import AppKit
import Foundation

struct AssetSize {
  let width: Int
  let height: Int
}

let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let outputDirectory = root.appendingPathComponent("assets", isDirectory: true)

func color(_ hex: UInt32) -> NSColor {
  let red = CGFloat((hex >> 16) & 0xFF) / 255.0
  let green = CGFloat((hex >> 8) & 0xFF) / 255.0
  let blue = CGFloat(hex & 0xFF) / 255.0
  return NSColor(red: red, green: green, blue: blue, alpha: 1.0)
}

func writePNG(_ image: NSImage, to url: URL, size: AssetSize) throws {
  guard let representation = NSBitmapImageRep(
    bitmapDataPlanes: nil,
    pixelsWide: size.width,
    pixelsHigh: size.height,
    bitsPerSample: 8,
    samplesPerPixel: 4,
    hasAlpha: true,
    isPlanar: false,
    colorSpaceName: .deviceRGB,
    bytesPerRow: 0,
    bitsPerPixel: 32
  ) else {
    throw NSError(domain: "AppAssets", code: 1, userInfo: [NSLocalizedDescriptionKey: "Could not create bitmap"])
  }

  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: representation)
  image.draw(in: NSRect(x: 0, y: 0, width: size.width, height: size.height))
  NSGraphicsContext.restoreGraphicsState()

  guard let data = representation.representation(using: .png, properties: [:]) else {
    throw NSError(domain: "AppAssets", code: 2, userInfo: [NSLocalizedDescriptionKey: "Could not encode PNG"])
  }

  try data.write(to: url)
}

func run(_ executable: String, _ arguments: [String]) throws {
  let process = Process()
  process.executableURL = URL(fileURLWithPath: executable)
  process.arguments = arguments
  try process.run()
  process.waitUntilExit()

  if process.terminationStatus != 0 {
    throw NSError(domain: "AppAssets", code: Int(process.terminationStatus), userInfo: [
      NSLocalizedDescriptionKey: "\(executable) failed with status \(process.terminationStatus)"
    ])
  }
}

func stripAlphaWithSips(_ url: URL) throws {
  let jpegURL = url.deletingPathExtension().appendingPathExtension("jpg")
  try run("/usr/bin/sips", ["-s", "format", "jpeg", "-s", "formatOptions", "100", url.path, "--out", jpegURL.path])
  try run("/usr/bin/sips", ["-s", "format", "png", jpegURL.path, "--out", url.path])
  try? FileManager.default.removeItem(at: jpegURL)
}

func drawOrbitalMark(in rect: NSRect, scale: CGFloat) {
  let center = NSPoint(x: rect.midX, y: rect.midY + 6 * scale)
  let ringColor = NSColor.white.withAlphaComponent(0.22)

  for index in 0..<3 {
    let radius = (112 + CGFloat(index) * 58) * scale
    let ring = NSBezierPath(ovalIn: NSRect(
      x: center.x - radius,
      y: center.y - radius,
      width: radius * 2,
      height: radius * 2
    ))
    ring.lineWidth = 3.5 * scale
    ringColor.setStroke()
    ring.stroke()
  }

  let nodes: [(CGFloat, CGFloat, UInt32)] = [
    (-165, 104, 0xB7DDF5),
    (154, 132, 0xF8D36F),
    (-132, -126, 0xF6A7B9),
    (166, -96, 0x95D6BE)
  ]

  for node in nodes {
    let nodeRect = NSRect(
      x: center.x + node.0 * scale,
      y: center.y + node.1 * scale,
      width: 72 * scale,
      height: 72 * scale
    )
    color(node.2).setFill()
    NSBezierPath(ovalIn: nodeRect).fill()
    NSColor.white.withAlphaComponent(0.9).setStroke()
    let outline = NSBezierPath(ovalIn: nodeRect.insetBy(dx: 3 * scale, dy: 3 * scale))
    outline.lineWidth = 4 * scale
    outline.stroke()
  }

  let starRect = NSRect(x: center.x - 92 * scale, y: center.y - 92 * scale, width: 184 * scale, height: 184 * scale)
  let paragraph = NSMutableParagraphStyle()
  paragraph.alignment = .center
  let starAttributes: [NSAttributedString.Key: Any] = [
    .font: NSFont.systemFont(ofSize: 122 * scale, weight: .heavy),
    .foregroundColor: color(0xFFFFFF),
    .paragraphStyle: paragraph
  ]
  NSString(string: "*").draw(in: starRect, withAttributes: starAttributes)
}

func makeIcon(size: AssetSize) -> NSImage {
  let image = NSImage(size: NSSize(width: size.width, height: size.height))
  image.lockFocus()

  let rect = NSRect(x: 0, y: 0, width: size.width, height: size.height)

  let background = NSGradient(colors: [
    color(0x0A2540),
    color(0x1E5A8C),
    color(0x2774AE)
  ])!
  background.draw(in: rect, angle: 135)

  let highlightRadius = CGFloat(size.width) * 0.6
  let highlightCenter = NSPoint(
    x: rect.midX - CGFloat(size.width) * 0.22,
    y: rect.midY + CGFloat(size.height) * 0.22
  )
  let highlightRect = NSRect(
    x: highlightCenter.x - highlightRadius,
    y: highlightCenter.y - highlightRadius,
    width: highlightRadius * 2,
    height: highlightRadius * 2
  )
  if let highlight = NSGradient(colors: [
    NSColor.white.withAlphaComponent(0.22),
    NSColor.white.withAlphaComponent(0.0)
  ]) {
    highlight.draw(in: highlightRect, relativeCenterPosition: .zero)
  }

  let scale = CGFloat(min(size.width, size.height)) / 1024.0
  let fontSize = 680 * scale
  let letterAttributes: [NSAttributedString.Key: Any] = [
    .font: NSFont(name: "AvenirNext-Heavy", size: fontSize) ?? NSFont.systemFont(ofSize: fontSize, weight: .heavy),
    .foregroundColor: color(0xFFD100),
    .kern: -8.0 * scale
  ]
  let letter = NSAttributedString(string: "B", attributes: letterAttributes)
  let letterSize = letter.size()
  let letterRect = NSRect(
    x: (CGFloat(size.width) - letterSize.width) / 2,
    y: (CGFloat(size.height) - letterSize.height) / 2 - fontSize * 0.06,
    width: letterSize.width,
    height: letterSize.height
  )
  letter.draw(in: letterRect)

  image.unlockFocus()
  return image
}

func makeSplash(size: AssetSize) -> NSImage {
  let image = NSImage(size: NSSize(width: size.width, height: size.height))
  image.lockFocus()

  let rect = NSRect(x: 0, y: 0, width: size.width, height: size.height)
  NSGradient(colors: [color(0xFFF8EF), color(0xECF7FF), color(0xFBEBF0)])!.draw(in: rect, angle: 55)

  let iconSize = min(size.width, size.height) / 3
  let iconRect = NSRect(
    x: (size.width - iconSize) / 2,
    y: (size.height - iconSize) / 2 + size.height / 12,
    width: iconSize,
    height: iconSize
  )
  makeIcon(size: AssetSize(width: iconSize, height: iconSize)).draw(in: iconRect)

  let paragraph = NSMutableParagraphStyle()
  paragraph.alignment = .center
  let attributes: [NSAttributedString.Key: Any] = [
    .font: NSFont(name: "AvenirNext-DemiBold", size: 58) ?? NSFont.systemFont(ofSize: 58, weight: .semibold),
    .foregroundColor: color(0x10141C),
    .paragraphStyle: paragraph
  ]
  NSString(string: "Bruin Plans").draw(
    in: NSRect(x: 0, y: iconRect.minY - 104, width: CGFloat(size.width), height: 80),
    withAttributes: attributes
  )

  image.unlockFocus()
  return image
}

try FileManager.default.createDirectory(at: outputDirectory, withIntermediateDirectories: true)

let icon = makeIcon(size: AssetSize(width: 1024, height: 1024))
let iconURL = outputDirectory.appendingPathComponent("icon.png")
let adaptiveIconURL = outputDirectory.appendingPathComponent("adaptive-icon.png")
let faviconURL = outputDirectory.appendingPathComponent("favicon.png")
let splashURL = outputDirectory.appendingPathComponent("splash-icon.png")

try writePNG(icon, to: iconURL, size: AssetSize(width: 1024, height: 1024))
try writePNG(icon, to: adaptiveIconURL, size: AssetSize(width: 1024, height: 1024))
try writePNG(makeIcon(size: AssetSize(width: 48, height: 48)), to: faviconURL, size: AssetSize(width: 48, height: 48))
try writePNG(makeSplash(size: AssetSize(width: 1242, height: 2436)), to: splashURL, size: AssetSize(width: 1242, height: 2436))

try stripAlphaWithSips(iconURL)
try stripAlphaWithSips(adaptiveIconURL)
try stripAlphaWithSips(faviconURL)
try stripAlphaWithSips(splashURL)
