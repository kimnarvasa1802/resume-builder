import Image from "next/image";
import featureFreeSrc from "public/assets/feature-free.svg";
import featureUSSrc from "public/assets/feature-us.svg";
import featurePrivacySrc from "public/assets/feature-privacy.svg";
import featureOpenSourceSrc from "public/assets/feature-open-source.svg";
import { Link } from "components/documentation";

const FEATURES = [
  {
    src: featureFreeSrc,
    title: "Free Forever",
    text: "Everyone should have free and easy access to a modern, professional resume design",
  },
  {
    src: featureUSSrc,
    title: "U.S. Best Practices",
    text: "Single-column layouts with real, selectable text that hiring software (ATS) reads in the right order, checked by automated tests",
  },
  {
    src: featurePrivacySrc,
    title: "Privacy Focus",
    text: "Your data stays in your browser, so only you have access to it and you stay in control",
  },
  {
    src: featureOpenSourceSrc,
    title: "Open-Source",
    text: (
      <>
        Resume Builder is open source, based on OpenResume, and its source code can be viewed
        by anyone on its{" "}
        <Link href="https://github.com/kimnarvasa1802/resume-builder">
          GitHub repository
        </Link>
      </>
    ),
  },
];

export const Features = () => {
  return (
    <section className="py-16 lg:py-36">
      <div className="mx-auto lg:max-w-4xl">
        <dl className="grid grid-cols-1 justify-items-center gap-y-8 lg:grid-cols-2 lg:gap-x-6 lg:gap-y-16">
          {FEATURES.map(({ src, title, text }) => (
            // <dl> may only hold <dt>/<dd> directly or wrapped in one <div>
            <div className="relative mx-2 w-96 self-center pl-16" key={title}>
              <dt className="text-2xl font-bold">
                <Image
                  src={src}
                  className="absolute left-0 top-1 h-12 w-12"
                  alt=""
                />
                {title}
              </dt>
              <dd className="mt-2">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
