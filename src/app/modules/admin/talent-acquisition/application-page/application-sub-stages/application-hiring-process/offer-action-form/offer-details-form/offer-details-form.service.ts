import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Evaluation } from '@shared/models/evaluation.model';
import { InterviewGETModel } from '@shared/models/interview.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { convertEvaluationScoreFrom100 } from '@shared/utilities/math-utils';

@Injectable({ providedIn: 'root' })
export class OfferDetailsFormService {
	constructor(private translateService: TranslateService, private websiteSettingsService: WebsiteSettingsService) {}

	generateRoleDescription({ roleDescription }: { roleDescription: string }): string {
		const domParser = new DOMParser();
		const roleDocument = domParser.parseFromString(roleDescription, 'text/html');

		const wrapperDiv = document.createElement('div');
		wrapperDiv.innerHTML = roleDocument.body.innerHTML;
		wrapperDiv.setAttribute('dir', document.dir);

		return wrapperDiv.outerHTML;
	}

	generateInterviewResultTable({ interviewDetails }: { interviewDetails?: InterviewGETModel[] }): string {
		if (!interviewDetails?.length) {
			return '';
		}

		return interviewDetails
			.map((interviewDetail, index) => this.generateInterviewSection({ interviewDetail, interviewIndex: index }))
			.join('');
	}

	private generateInterviewSection({
		interviewDetail,
		interviewIndex,
	}: {
		interviewDetail: InterviewGETModel;
		interviewIndex: number;
	}): string {
		const translate = this.translateService.instant.bind(this.translateService);

		const interviewIndexLabel = translate('talent_acquisition.interview_index', {
			interviewIndex: interviewIndex + 1,
		});

		const tableHeaders = this.generateTableHeaders();
		const rowsHtml = interviewDetail.evaluation
			?.map((evaluationData: Evaluation) =>
				this.generateInterviewerRow({
					evaluationData,
				}),
			)
			.join('');

		return `
      <div dir="${document.dir}" style="margin-bottom: 24px;">
        <h4>${interviewIndexLabel}</h4>
        <table border="1" cellspacing="0" cellpadding="5" style="border-collapse: collapse; width: 100%; margin-top: 8px;">
          ${tableHeaders}
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>
    `;
	}

	private generateTableHeaders(): string {
		const translate = this.translateService.instant.bind(this.translateService);
		const interviewerLabel = translate('talent_acquisition.interviewer');
		const ratingLabel = translate('talent_acquisition.rating');
		const recommendationLabel = translate('talent_acquisition.recommendation');
		const generalCommentsLabel = translate('talent_acquisition.general_comments');

		return `
      <thead style="background-color: #f3f4f6;">
        <tr>
          <th>${interviewerLabel}</th>
          <th>${ratingLabel}</th>
          <th>${recommendationLabel}</th>
          <th>${generalCommentsLabel}</th>
        </tr>
      </thead>
    `;
	}

	private generateInterviewerRow({ evaluationData }: { evaluationData: Evaluation }): string {
		const delegatee = evaluationData?.delegatee;
		const evaluationScore = this.websiteSettingsService?.getWebsiteSettings()?.evaluation_form_score;
		const user = evaluationData?.by;

		const userName = delegatee?.full_name || user?.full_name || this.translateService.instant('others.not_found');
		const delegateeName = delegatee?.full_name
			? `${this.translateService.instant('others.comma_v4')}${this.translateService.instant(
					'delegation_transactions.on_behalf_of',
			  )} ${userName.full_name || user?.full_name}`
			: '';
		const fullName = `${userName}${delegateeName}`;

		const score = convertEvaluationScoreFrom100({
			score: evaluationData?.score ?? 0,
			toScale: evaluationScore,
		});

		const recommendation =
			evaluationData?.evaluation_form?.recommendation_options?.find(opt => opt.selected)?.name || '';

		const comment = evaluationData?.evaluation_form?.comment || '';

		return `
      <tr  style="text-align: center; vertical-align: middle;">
        <td>${fullName}</td>
        <td>${score}</td>
        <td>${recommendation}</td>
        <td>${comment}</td>
      </tr>
    `;
	}
}
