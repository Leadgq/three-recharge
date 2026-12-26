import SunCalc from 'suncalc'

export function createSunClock() {
    let latitude = 31.2304
    let longitude = 121.4737
    let site = '上海（默认）'
    let simulation = null
    const bar = document.createElement('section')
    bar.style.cssText = `
        position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
        width: max-content; max-width: 90vw; box-sizing: border-box;
        background: #10253df2; color: white; padding: 12px 16px;
        border-radius: 10px; text-align: center; font: 14px/1.8 system-ui;
    `
    bar.innerHTML = '<div></div><button>模拟白昼</button><button>使用我的位置</button>'
    const [status, toggle, locate] = bar.children
    for (const button of [toggle, locate]) {
        button.style.cssText = 'margin: 6px 4px 0; border: 0; border-radius: 6px; padding: 8px 12px; cursor: pointer; background: #b5eddd; color: #10253d'
    }
    document.body.appendChild(bar)

    function realtime() {
        simulation = null
        toggle.textContent = '模拟白昼'
    }

    toggle.onclick = () => {
        if (simulation) {
            realtime()
            return
        }
        // 用当地平太阳时的正午选定日期，避免凌晨取到前一天的日出。
        const day = 86400000
        const offset = longitude / 360 * day
        const noon = Math.floor((Date.now() + offset) / day) * day + day / 2 - offset
        const times = SunCalc.getTimes(new Date(noon), latitude, longitude)
        let start = +times.sunrise
        let end = +times.sunset
        if (!Number.isFinite(start + end)) {
            start = noon - day / 2
            end = start + day
        }
        simulation = { start, end, since: performance.now() }
        toggle.textContent = '返回实时'
    }

    locate.onclick = () => {
        function failed() {
            locate.disabled = false
            locate.textContent = '定位失败，重试'
        }
        if (!navigator.geolocation) {
            failed()
            return
        }
        locate.disabled = true
        locate.textContent = '定位中…'
        navigator.geolocation.getCurrentPosition(({ coords }) => {
            latitude = coords.latitude
            longitude = coords.longitude
            site = '当前位置'
            locate.disabled = false
            locate.textContent = '重新定位'
            realtime()
        }, failed, { timeout: 10000 })
    }

    return function readSun(time) {
        let date = new Date()
        if (simulation) {
            const { start, end, since } = simulation
            const progress = Math.max(0, time - since) / 30000
            if (progress >= 1) {
                realtime()
            } else {
                date = new Date(start + (end - start) * progress)
            }
        }
        const position = SunCalc.getPosition(date, latitude, longitude)
        const mode = simulation ? '模拟' : '实时'
        const clock = date.toTimeString().slice(0, 8)
        const degrees = position.altitude * 180 / Math.PI
        const state = degrees > 0 ? '追光' : '夜间平放'
        const label = `${site} · ${mode} ${clock}（设备时间）· 高度 ${degrees.toFixed(1)}° · ${state}`
        if (status.textContent !== label) {
            status.textContent = label
        }
        return position
    }
}
