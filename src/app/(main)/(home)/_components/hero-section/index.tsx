import { ArrowUpRight, Asterisk, Plus } from "lucide-react";
import { PageContainer } from "@/src/components/(layout)/page-container";
import { DictionarySearch } from "@/src/components/(shared)/dictionary-search";
import styles from "./hero-section.module.css";

export function HeroSection() {
  return (
    <PageContainer>
      <section className={styles.scene} aria-labelledby="hero-heading">
        <div className={styles.geometry} aria-hidden="true" />

        <h1 id="hero-heading" className={styles.headline}>
          Japanese, one word
          <br />
          <span>at a time.</span>
        </h1>

        <span className={styles.kanji} lang="ja" aria-hidden="true">
          日本
        </span>
        <span className={styles.kana} lang="ja" aria-hidden="true">
          かな
        </span>

        <a
          className={styles.action}
          href="#word-search"
          aria-label="Go to dictionary search"
        >
          <ArrowUpRight aria-hidden="true" strokeWidth={1.35} />
        </a>

        <div className={styles.lookup}>
          <DictionarySearch inputId="word-search" placeholder="Search for a word..." />
        </div>

        <div className={styles.features}>
          <section id="characters" className={styles.characters}>
            <Plus aria-hidden="true" strokeWidth={1} />
            <h2>Characters</h2>
            <p>A reference for kanji, hiragana, and katakana.</p>
          </section>
          <section id="sentences" className={styles.sentences}>
            <Plus aria-hidden="true" strokeWidth={1} />
            <h2>Sentences</h2>
            <p>Read Japanese words in context.</p>
          </section>
          <section id="anime" className={styles.anime}>
            <Asterisk aria-hidden="true" strokeWidth={0.85} />
            <h2>Anime vocabulary</h2>
            <p>Explore the Japanese used in anime.</p>
          </section>
        </div>
      </section>
    </PageContainer>
  );
}
