import CompanionRobot from "@/components/ui/companion-robot"

export default function HeroRobot() {
  return (
    <CompanionRobot
      id="hero-companion-robot"
      label="Interactive 3D companion robot for Obede Dintala"
      shellColor="#f4f4f1"
      metalColor="#2b2c30"
      rubberColor="#1b1b1f"
      glassColor="#0a0a0e"
      ledColor="#5b56d6"
      screenColor="#121216"
      screenTitle="OBEDE"
      screenTagline="ENGINEER"
      titleFont={{ fontFamily: "'General Sans', system-ui, sans-serif", fontWeight: 700 }}
      taglineFont={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontWeight: 500 }}
      openOn="hover"
      size={460}
      turn={-18}
      followPointer
      headFollow={22}
      waveEvery={8}
      blinkEvery={5}
      pulseSeconds={2.4}
      breathing={0.6}
      ledGlow={110}
      openSpeed={0.35}
      waveSpeed={100}
      style={{ maxWidth: "min(460px, calc((100svh - 10rem) * 0.8))" }}
    />
  )
}
