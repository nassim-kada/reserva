interface LogoProps {
  className?: string;
  inverted?: boolean;
}

export default function Logo({ className = "", inverted = false }: LogoProps) {
  return (
    <span className={`inline-flex items-center leading-none select-none ${className}`}>
      <img
        src="/logo.png"
        alt="RESERVA"
        style={{
          height: "2em",
          width: "auto",
          objectFit: "contain",
          filter: inverted ? "brightness(0) invert(1)" : "none",
        }}
      />
    </span>
  );
}
