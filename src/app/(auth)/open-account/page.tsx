import Link from "next/link";
import { Button } from "@/components/Button";
import { config } from "@/config";
import { content } from "@/content";
import { BackIcon } from "@/shell/icons";

export default function OpenAccountPage() {
  const t = content.auth.open;
  return (
    <>
      <Link href="/login" className="auth__link auth__backlink">
        <BackIcon />
        {t.back}
      </Link>
      <div className="auth__art">{t.art}</div>
      <h1>{t.title}</h1>
      <p className="auth__lead">{t.body}</p>
      <Button href={config.openAccountUrl} full>
        {t.go}
      </Button>
      <Button href="/" variant="secondary" full>
        {t.home}
      </Button>
    </>
  );
}
