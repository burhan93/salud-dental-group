// Policy page body. Reuses the exact Divi structure (sections, rows, modules and
// classes) of the existing Privacy Policy page, so it is styled by that page's
// original stylesheet: blue title band (section 0) and text section (section 1).
import DraftNotice from './DraftNotice';

export default function PolicyContent({ title, children, draft = true }) {
  return (
    <main id="main-content">
      <article className="page type-page status-publish">
        <div className="entry-content">
          <div className="et-l et-l--post">
            <div className="et_builder_inner_content et_pb_gutters2">
              <div className="et_pb_section et_pb_section_0 et_pb_with_background et_section_regular">
                <div className="et_pb_row et_pb_row_0">
                  <div className="et_pb_column et_pb_column_4_4 et_pb_column_0 et_pb_css_mix_blend_mode_passthrough et-last-child">
                    <div className="et_pb_module et_pb_text et_pb_text_0 kbs-body-text et_pb_text_align_center et_pb_bg_layout_light">
                      <div className="et_pb_text_inner"><h1>{title}</h1></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="et_pb_section et_pb_section_1 kbs-welcome-section et_pb_with_background et_section_regular">
                <div className="et_pb_row et_pb_row_1 et_pb_equal_columns et_pb_gutters3">
                  <div className="et_pb_column et_pb_column_4_4 et_pb_column_1 kbs-content-col et_pb_css_mix_blend_mode_passthrough et-last-child">
                    <div className="et_pb_module et_pb_text et_pb_text_1 kbs-body-text kbs-heading-title et_pb_text_align_left et_pb_bg_layout_light">
                      <div className="et_pb_text_inner sdg-policy">
                        {draft ? <DraftNotice /> : null}
                        {children}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
    </main>
  );
}
