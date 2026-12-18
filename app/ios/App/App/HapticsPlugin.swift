import Foundation
import Capacitor
import UIKit

// Vibration för Kitebell Tower (1.2, förslaget a10 i rapporten 18 dec): lätt vid hopp, stark vid klockan och vid fall.
// js/app.js G.buzz() anropar det som window.Capacitor.Plugins.Haptics med samma namn och värden som @capacitor/haptics
// (impact {style: LIGHT|MEDIUM|HEAVY}, notification {type: SUCCESS|WARNING|ERROR}), så inget npm-paket behövs.
@objc(HapticsPlugin)
public class HapticsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "HapticsPlugin"
    public let jsName = "Haptics"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "impact", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "notification", returnType: CAPPluginReturnPromise),
    ]

    @objc func impact(_ call: CAPPluginCall) {
        let s = call.getString("style") ?? "LIGHT"
        let stil: UIImpactFeedbackGenerator.FeedbackStyle = s == "HEAVY" ? .heavy : s == "MEDIUM" ? .medium : .light
        DispatchQueue.main.async {
            let g = UIImpactFeedbackGenerator(style: stil)
            g.prepare(); g.impactOccurred()
            call.resolve()
        }
    }

    @objc func notification(_ call: CAPPluginCall) {
        let t = call.getString("type") ?? "SUCCESS"
        let typ: UINotificationFeedbackGenerator.FeedbackType = t == "ERROR" ? .error : t == "WARNING" ? .warning : .success
        DispatchQueue.main.async {
            let g = UINotificationFeedbackGenerator()
            g.prepare(); g.notificationOccurred(typ)
            call.resolve()
        }
    }
}
