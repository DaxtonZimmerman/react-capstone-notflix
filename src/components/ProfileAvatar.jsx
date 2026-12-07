export default function ProfileAvatar({ profile, compact = false }) {
  return (
    <span
      className={`profile-avatar avatar-${profile.color}${compact ? " small-avatar" : ""}`}
      aria-hidden="true"
    >
      <span className="avatar-face">
        <span className="avatar-eyes" />
        <span className="avatar-smile" />
      </span>
    </span>
  );
}
