import { Document, Page, View } from "@react-pdf/renderer";
import { TemplateContext, getTemplate } from "components/Resume/ResumePDF/template";
import { styles, spacing } from "components/Resume/ResumePDF/styles";
import { ResumePDFProfile } from "components/Resume/ResumePDF/ResumePDFProfile";
import { ResumePDFText } from "components/Resume/ResumePDF/common";
import { SuppressResumePDFErrorMessage } from "components/Resume/ResumePDF/common/SuppressResumePDFErrorMessage";
import { DEFAULT_FONT_COLOR, type Settings } from "lib/redux/settingsSlice";
import { toParagraphs, type CoverLetter } from "lib/redux/coverLetterSlice";
import type { ResumeProfile } from "lib/redux/types";

/**
 * A cover letter in the same template, color and font as the resume, so the two match.
 * Single column with real text, like the resume.
 */
export const CoverLetterPDF = ({
  profile,
  letter,
  settings,
  isPDF = false,
}: {
  profile: ResumeProfile;
  letter: CoverLetter;
  settings: Settings;
  isPDF?: boolean;
}) => {
  const template = getTemplate(settings.template);
  const themeColor = !template.colored
    ? DEFAULT_FONT_COLOR
    : settings.themeColor || DEFAULT_FONT_COLOR;
  const { date, recipient, company, jobTitle, body, closing } = letter;
  const paragraphs = toParagraphs(body);
  const gap = { marginTop: spacing["4"] };

  return (
    <TemplateContext.Provider value={template}>
      <Document
        title={`${profile.name} Cover Letter`}
        author={profile.name}
        producer={"Resume Builder (based on OpenResume)"}
      >
        <Page
          size={settings.documentSize === "A4" ? "A4" : "LETTER"}
          style={{
            ...styles.flexCol,
            color: DEFAULT_FONT_COLOR,
            fontFamily: settings.fontFamily,
            fontSize: settings.fontSize + "pt",
            paddingTop: spacing[8],
            paddingBottom: spacing[8],
          }}
        >
          {template.topBar && (
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: spacing["full"],
                height: spacing[3.5],
                backgroundColor: themeColor,
              }}
            />
          )}
          <View style={{ ...styles.flexCol, padding: `${spacing[0]} ${spacing[20]}` }}>
            {/* Same header as the resume; the objective belongs on the resume only */}
            <ResumePDFProfile
              profile={{ ...profile, summary: "" }}
              themeColor={themeColor}
              isPDF={isPDF}
            />
            <View style={{ ...styles.flexCol, marginTop: spacing["8"] }}>
              {date && <ResumePDFText>{date}</ResumePDFText>}
              {(recipient || company) && (
                <View style={{ ...styles.flexCol, ...(date ? gap : {}) }}>
                  {recipient && <ResumePDFText>{recipient}</ResumePDFText>}
                  {company && <ResumePDFText>{company}</ResumePDFText>}
                </View>
              )}
              {jobTitle && (
                <ResumePDFText bold={true} style={gap}>
                  {`Re: ${jobTitle}`}
                </ResumePDFText>
              )}
              <ResumePDFText style={gap}>
                {`Dear ${recipient.trim() || "Hiring Manager"},`}
              </ResumePDFText>
              {paragraphs.map((p, idx) => (
                <ResumePDFText key={idx} style={gap}>
                  {p}
                </ResumePDFText>
              ))}
              <View wrap={false} style={{ ...styles.flexCol, marginTop: spacing["6"] }}>
                <ResumePDFText>{closing}</ResumePDFText>
                <ResumePDFText bold={true} themeColor={themeColor} style={{ marginTop: spacing["2"] }}>
                  {profile.name}
                </ResumePDFText>
              </View>
            </View>
          </View>
        </Page>
      </Document>
      <SuppressResumePDFErrorMessage />
    </TemplateContext.Provider>
  );
};
