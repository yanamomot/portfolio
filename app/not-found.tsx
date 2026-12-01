import type { Metadata } from "next";
import { CONTACTS } from "@/content/site/common";
import { WORK } from "@/content/site/work";
import { Button } from "@/ui/Button";
import styles from "./not-found.module.css";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="top" tabIndex={-1} className={styles.page}>
      <h1 className={styles.title}>This page doesn&rsquo;t exist.</h1>
      <p className={styles.text}>The address may be mistyped, or the page was moved.</p>
      <div className={styles.actions}>
        <Button variant="action" href="/">
          Go to the home page
        </Button>
        <a className={styles.mail} href={WORK.case.href}>
          {WORK.case.name}
        </a>
        <a className={styles.mail} href={`mailto:${CONTACTS.email}`}>
          {CONTACTS.email}
        </a>
      </div>
    </main>
  );
}
