import Link from "next/link";
import { Button } from "@/components/Button";
import { config } from "@/config";
import { content } from "@/content";
import { BackIcon, BoltIcon, DocIcon, PhoneIcon, PinIcon } from "@/shell/icons";

export default function FindAccountNumberPage() {
  const t = content.auth.find;
  const rows = [
    { icon: <PhoneIcon />, title: t.app[0], body: t.app[1] },
    { icon: <DocIcon />, title: t.statement[0], body: t.statement[1] },
    { icon: <BoltIcon />, title: t.dial(config.dialCode), body: t.dialBody },
    { icon: <PinIcon />, title: t.branch[0], body: t.branch[1] },
  ];
  return (
    <>
      <Link href="/login" className="auth__link auth__backlink">
        <BackIcon />
        {t.back}
      </Link>
      <h1>{t.title}</h1>
      <p className="auth__lead">{t.lead}</p>
      <ul className="auth__list">
        {rows.map((r) => (
          <li key={r.title}>
            <span className="auth__icon">{r.icon}</span>
            <div>
              <p className="auth__rowtitle">{r.title}</p>
              <p className="auth__rowbody">{r.body}</p>
            </div>
          </li>
        ))}
      </ul>
      <Button href="/login" full>
        {t.back}
      </Button>
      <Button href="/branches" variant="secondary" full>
        {t.findBranch}
      </Button>
    </>
  );
}
