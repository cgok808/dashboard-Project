import { ICONS } from "../utils/icons";

// Icons picked from the full set carry their own drawing. Without an icon, the
// first letter of the name is used.
const AppIcon = ({ app, className = "" }) => {
  if (app.path)
    return (
      <svg
        viewBox='0 0 256 256'
        width='1em'
        height='1em'
        fill='currentColor'
        className={className}
      >
        <path d={app.path} />
      </svg>
    );

  const Icon = Object.hasOwn(ICONS, app.icon) ? ICONS[app.icon] : null;
  return Icon ? (
    <Icon className={className} />
  ) : (
    <span aria-hidden='true' className={`font-bold leading-none ${className}`}>
      {[...app.name][0]?.toUpperCase()}
    </span>
  );
};

export default AppIcon;
