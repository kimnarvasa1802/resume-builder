import { useTemplate, tint } from "components/Resume/ResumePDF/template";
import { View } from "@react-pdf/renderer";
import {
  ResumePDFIcon,
  type IconType,
} from "components/Resume/ResumePDF/common/ResumePDFIcon";
import { styles, spacing } from "components/Resume/ResumePDF/styles";
import {
  ResumePDFLink,
  ResumePDFSection,
  ResumePDFText,
} from "components/Resume/ResumePDF/common";
import type { ResumeProfile } from "lib/redux/types";

export const ResumePDFProfile = ({
  profile,
  themeColor,
  isPDF,
}: {
  profile: ResumeProfile;
  themeColor: string;
  isPDF: boolean;
}) => {
  const { name, email, phone, url, summary, location } = profile;
  const template = useTemplate();
  const isCenter = template.align === "center";
  // Banner: a tinted band from edge to edge, cancelling the page and content padding
  const bannerStyle =
    template.header === "banner"
      ? {
          marginTop: "-" + spacing[8],
          marginLeft: "-" + spacing[20],
          marginRight: "-" + spacing[20],
          padding: `${spacing[8]} ${spacing[20]} ${spacing[4]}`,
          backgroundColor: tint(themeColor, 0.12),
          borderBottom: `2pt solid ${themeColor}`,
        }
      : {};
  // Several websites can be entered separated by commas (e.g. portfolio, GitHub, LinkedIn)
  const urls = url.split(",").map((u) => u.trim()).filter(Boolean);
  const iconProps: [string, string][] = [
    ["email", email],
    ["phone", phone],
    ["location", location],
    ...urls.map((u): [string, string] => ["url", u]),
  ];

  return (
    <ResumePDFSection
      style={{
        marginTop: spacing["0"],
        ...bannerStyle,
        ...(isCenter && { alignItems: "center" }),
      }}
    >
      <ResumePDFText
        bold={true}
        themeColor={themeColor}
        style={{ fontSize: `${template.nameSize}pt` }}
      >
        {name}
      </ResumePDFText>
      {summary && <ResumePDFText>{summary}</ResumePDFText>}
      <View
        style={{
          ...styles.flexRowBetween,
          flexWrap: "wrap",
          marginTop: spacing["0.5"],
          // Modern spreads contacts across the line; the others keep them together
          ...(isCenter && { justifyContent: "center", gap: spacing["4"] }),
          ...(!isCenter &&
            template.id !== "modern" && {
              justifyContent: "flex-start",
              columnGap: spacing["5"],
              rowGap: spacing["1"],
            }),
        }}
      >
        {iconProps.map(([key, value], idx) => {
          if (!value) return null;

          let iconType = key as IconType;
          if (key === "url") {
            if (value.includes("github")) {
              iconType = "url_github";
            } else if (value.includes("linkedin")) {
              iconType = "url_linkedin";
            }
          }

          const shouldUseLinkWrapper = ["email", "url", "phone"].includes(key);
          const Wrapper = ({ children }: { children: React.ReactNode }) => {
            if (!shouldUseLinkWrapper) return <>{children}</>;

            let src = "";
            switch (key) {
              case "email": {
                src = `mailto:${value}`;
                break;
              }
              case "phone": {
                src = `tel:${value.replace(/[^\d+]/g, "")}`; // Keep only + and digits
                break;
              }
              default: {
                src = value.startsWith("http") ? value : `https://${value}`;
              }
            }

            return (
              <ResumePDFLink src={src} isPDF={isPDF}>
                {children}
              </ResumePDFLink>
            );
          };

          return (
            <View
              key={idx}
              style={{
                ...styles.flexRow,
                alignItems: "center",
                gap: spacing["1"],
              }}
            >
              <ResumePDFIcon type={iconType} isPDF={isPDF} />
              <Wrapper>
                <ResumePDFText>{value}</ResumePDFText>
              </Wrapper>
            </View>
          );
        })}
      </View>
    </ResumePDFSection>
  );
};
