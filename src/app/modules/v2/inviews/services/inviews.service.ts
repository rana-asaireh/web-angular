import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { SUPPRESS_ERRORS_FLAG, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import {
	AI_TECHNICAL_INTERVIEW,
	INVIEWS_LEVEL,
	INVIEWS_REPORT_TYPE,
	INVIEWS_TRAITS_TYPES,
	MILITARY_TRAITS_LEVELS_DEFAULTS,
	TEST_PASS_PERCENTAGE_DEFAULT_VALUE,
	TEST_PASS_PERCENTAGE_KEY,
} from '@shared/constants/inviews';
import { ADMIN_ROLES } from '@shared/constants/roles';
import {
	BigFiveMapper,
	InviewsInterviewResult,
	InviewsJob,
	InviewsJobDetails,
	InviewsJobResponse,
	InviewsLookup,
	InviewsStatusResponse,
	InviewsSubscription,
	InviewsTargetedProfile,
	InviewsTargetedProfileGetModel,
	InviewsTargetedProfiles,
	InviewsType,
	InviewsTypes,
	InvitationBody,
	InvitationResponse,
	PostDescription,
	SelectedInviewsData,
	TargetProfile,
} from '@shared/models/inviews.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class InviewsService {
	constructor(
		private http: HttpClient,
		private toastService: ToastService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
	) {}

	createJob(body: InviewsJob[]): Observable<InviewsJobResponse> {
		return this.http.post<InviewsJobResponse>(apiPaths.integrations.inviews.createInviewsJob, body, {
			params: { [SUPPRESS_ERRORS_FLAG]: true },
		});
	}

	updateJob(data: { body: InviewsJob[] }): Observable<InviewsJobResponse> {
		return this.http.put<InviewsJobResponse>(apiPaths.integrations.inviews.createInviewsJob, data.body, {
			params: { [SUPPRESS_ERRORS_FLAG]: true },
		});
	}

	getLanguages(data: { apiLink: string }): Observable<InviewsLookup[]> {
		return this.http.get<InviewsLookup[]>(
			apiPaths.integrations.inviews.getLanguages.replace('{api}', data.apiLink),
		);
	}

	getInterviews(data: { apiLink: string }): Observable<InviewsLookup[]> {
		return this.http.get<InviewsLookup[]>(
			apiPaths.integrations.inviews.getInterviews.replace('{api}', data.apiLink),
		);
	}

	getBigFiveMapping(apiLink: string): Observable<BigFiveMapper> {
		return this.http.get<BigFiveMapper>(apiPaths.integrations.inviews.getBigFiveMappings.replace('{api}', apiLink));
	}

	checkInviewsSubsicription(): Observable<InviewsSubscription> {
		return this.http.get<InviewsSubscription>(apiPaths.integrations.inviews.inviewsSubscriptions, {
			params: { [SUPPRESS_ERRORS_FLAG]: true },
		});
	}

	sendInvitation(invitationBody: InvitationBody): Observable<InvitationResponse> {
		return this.http.post<InvitationResponse>(apiPaths.integrations.inviews.inviteCandidate, invitationBody);
	}

	resendInvitation(invitationId: string, invitationBody: InvitationBody): Observable<InvitationResponse> {
		return this.http.post<InvitationResponse>(
			apiPaths.integrations.inviews.reInviteCandidate.replace('{id}', invitationId),
			invitationBody,
		);
	}

	getInviewsStatus(invitationId: string): Observable<InviewsStatusResponse> {
		return this.http.get<InviewsStatusResponse>(
			apiPaths.integrations.inviews.getInvitationStatus.replace('{id}', invitationId),
			{ params: { [SUPPRESS_ERRORS_FLAG]: true } },
		);
	}

	getInterviewResult({ invitationId }: { invitationId: string }): Observable<InviewsInterviewResult> {
		return this.http.get<InviewsInterviewResult>(
			apiPaths.integrations.inviews.getInterviewResult.replace('{id}', invitationId),
			{ params: { type: INVIEWS_REPORT_TYPE.REPORT } },
		);
	}

	withdrawInvitation(data: { invitationId: string }): Observable<any> {
		return this.http.post(apiPaths.integrations.inviews.withdrawInvitation.replace('{id}', data.invitationId), {});
	}

	downloadInviewsReport(invitationId: string): Observable<Blob> {
		return this.http.get(apiPaths.integrations.inviews.getInterviewResult.replace('{id}', invitationId), {
			params: { type: INVIEWS_REPORT_TYPE.PDF },
			responseType: 'blob',
		});
	}

	getInviewsJobDetails(data: { inviewsJobId: string }): Observable<InviewsJobDetails> {
		return this.http.get<InviewsJobDetails>(
			apiPaths.integrations.inviews.inviewsJobDetails.replace('{id}', data.inviewsJobId),
		);
	}

	getTargetedProfiles(params?: {
		name?: string;
		page?: number;
		status?: string;
	}): Observable<InviewsTargetedProfiles> {
		return this.http.get<InviewsTargetedProfiles>(apiPaths.integrations.inviews.getAllTargetedProfiles, { params });
	}

	getOneTargetedProfile(params: { inviewsJobId: string }): Observable<InviewsTargetedProfileGetModel> {
		return this.http.get<InviewsTargetedProfileGetModel>(
			apiPaths.integrations.inviews.getOneTargetedProfile.replace('{id}', params.inviewsJobId),
		);
	}

	createTargetedProfile(data: { body: InviewsTargetedProfile }): Observable<InviewsTargetedProfileGetModel> {
		return this.http.post<InviewsTargetedProfileGetModel>(
			apiPaths.integrations.inviews.createTargetedProfile,
			data.body,
		);
	}

	updateTargetedProfile(data: { id: string; body: InviewsTargetedProfile }): Observable<InviewsJobDetails> {
		return this.http.put<InviewsJobDetails>(
			apiPaths.integrations.inviews.updateTargetedProfile.replace('{id}', data.id),
			data.body,
		);
	}

	deleteTargetedProfile(data: { id: string; restore: boolean }): Observable<InviewsJobDetails> {
		return this.http.delete<InviewsJobDetails>(
			apiPaths.integrations.inviews.deleteTargetedProfile.replace('{id}', data.id),
			{ params: { restore: !!data.restore } },
		);
	}

	canEditInviewsJobs(): boolean {
		return this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_INVIEWS_JOBS);
	}

	getInviewsTypes(): Observable<InviewsTypes> {
		return this.http.get<InviewsTypes>(apiPaths.integrations.inviews.getInviewsTypes);
	}

	getInviewsWeightInputKey({ key }: { key: string }): string {
		return `${key}Weight`;
	}

	prepareInviewsMilitaryTraitsDefaultValues(): { [key: string]: number } {
		const inviewsFormValues: { [key: string]: number } = {};
		Object.entries(MILITARY_TRAITS_LEVELS_DEFAULTS).forEach(trait => {
			const traitKeyName = trait[0];
			const traitValue = trait[1];
			inviewsFormValues[traitKeyName] = traitValue.value;
			inviewsFormValues[this.getInviewsWeightInputKey({ key: traitKeyName })] = traitValue.weight;
		});
		inviewsFormValues[TEST_PASS_PERCENTAGE_KEY] = TEST_PASS_PERCENTAGE_DEFAULT_VALUE;
		return inviewsFormValues;
	}

	getDescriptionFromInviewsType({
		type,
		language,
	}: {
		type: string;
		language: string;
	}): Observable<PostDescription[]> {
		return this.http.get<PostDescription[]>(
			apiPaths.integrations.inviews.getDescriptionFromInviewsType.replace('{type}', type),
			{ params: { language } },
		);
	}

	showExpirationInviewsToastMessage({
		isInviewsExpired,
		isInviewsSuspended,
	}: {
		isInviewsExpired: boolean;
		isInviewsSuspended: boolean;
	}): void {
		this.toastService.show(
			this.translateService.instant('inviews.your_account_is') +
				(isInviewsExpired ? this.translateService.instant('inviews.expired') : '') +
				(isInviewsExpired && isInviewsSuspended ? this.translateService.instant('inviews.and') : '') +
				(isInviewsSuspended ? this.translateService.instant('inviews.suspended') : ''),
			{
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			},
		);
	}

	splitInviewsJobsForCreationAndUpdate({
		inviewsJobs,
	}: {
		inviewsJobs: InviewsJob[];
	}): { inviewsJobsCreatePayload: InviewsJob[]; inviewsJobsUpdatePayload: InviewsJob[] } {
		return {
			inviewsJobsCreatePayload: inviewsJobs.filter(({ _id }) => {
				return !_id;
			}),
			inviewsJobsUpdatePayload: inviewsJobs.filter(({ _id }) => {
				return _id;
			}),
		};
	}

	prepareInviewsJobsToSaveInJobPostAndShowSuccessToastMessage({
		createdInviewsJobs,
		selectedInviewsData,
		inviewsStages,
		isCopyJob,
	}: {
		createdInviewsJobs: InviewsJobResponse;
		selectedInviewsData: SelectedInviewsData;
		inviewsStages: string[];
		isCopyJob: boolean;
	}): void {
		inviewsStages
			.filter(stage => {
				return !!!selectedInviewsData[`inviews${stage}`] || isCopyJob;
			})
			.forEach((stage, index) => {
				selectedInviewsData[`inviews${stage}`] = createdInviewsJobs.Succeeded[index]._id;
			});
		this.toastService.show(this.translateService.instant('inviews.inviews_data_saved'), {
			classname: 'bg-success text-light',
			delay: TOAST_DEFAULT_DELAY,
		});
	}

	prepareInviewsDataForSubmition({
		inviewsStages,
		selectedInviewsData,
		formData,
		isCopyJob,
	}: {
		inviewsStages: string[];
		selectedInviewsData: SelectedInviewsData;
		formData: { [key: string]: string };
		isCopyJob: boolean;
	}): InviewsJob[] {
		return inviewsStages.map(stage => {
			const { target_profile_type, items, test_pass_percentage = undefined } = selectedInviewsData?.[
				`inviews_target_profile${stage}`
			] as InviewsTargetedProfile;

			const isAiTechnicalInterview = (target_profile_type as InviewsType).key === AI_TECHNICAL_INTERVIEW;
			return {
				...(!isCopyJob && { _id: selectedInviewsData?.[`inviews${stage}`] as string }),
				title: formData.title,
				country: selectedInviewsData.country || undefined,
				city: selectedInviewsData.city || undefined,
				sector: selectedInviewsData.sector || undefined,
				interview_lang: formData?.[`inviews_language${stage}`],
				target_profile: items,
				type: (target_profile_type as InviewsType).key,
				pass_score: test_pass_percentage,
				ai_technical_interview: isAiTechnicalInterview ? formData?.inviews_interview : undefined,
			};
		});
	}

	getInviewsProfessionalType({ inviewsTypes }: { inviewsTypes: InviewsType[] }): InviewsType {
		return inviewsTypes.find(inviewsType => inviewsType.key === INVIEWS_TRAITS_TYPES.PROFESSIONALS) as InviewsType;
	}

	cultureFitLevel(value: number): string {
		return value <= 40 ? INVIEWS_LEVEL.LOW : INVIEWS_LEVEL.HIGH;
	}

	private randomLow(value: number, total: number): number {
		const result = value - this._seeder(value) - this._seeder(Math.floor(total / 5));
		return result < 10 ? 15 : result > 40 ? 35 : result;
	}

	private randomHigh(value: number, total: number): number {
		const result = value + this._seeder(value) + this._seeder(Math.floor(total / 5));
		return result <= 40 ? 77 : result > 90 ? 90 : result;
	}

	private _seeder(value: number): number {
		const lookup = {
			0: [1, 2],
			10: [1, 2],
			20: [2, 3],
			30: [3, 4],
			40: [4, 5],
			50: [4, 5],
			60: [3, 4],
			70: [4, 3],
			80: [2, 1],
			90: [0, 1],
			100: [1, 1],
		};

		const [evenResult, oddResult] = lookup[Math.floor(value / 10) * 10];
		return value % 2 === 0 ? evenResult : oddResult;
	}

	getLevels(data: TargetProfile): { [key: string]: string } {
		const personalityTargets: { [key: string]: string } = {};

		(data.postDescriptions as PostDescription[]).forEach(({ percentages_for_level, key }) => {
			const { level_1, level_2, level_3 } = percentages_for_level;
			personalityTargets[key] = this.levelComparison({
				value: (data?.[key] as number) || 0,
				level_1,
				level_2,
				level_3,
			});
		});
		return personalityTargets;
	}

	getInviewsLevels({
		values,
		postDescriptions,
	}: {
		values: { [key: string]: number };
		postDescriptions: PostDescription[];
	}): { [key: string]: string } {
		const personalityTargets: { [key: string]: string } = {};

		postDescriptions.forEach(level => {
			const { level_1, level_2, level_3 } = level.percentages_for_level;
			personalityTargets[level.key] = this.levelComparison({
				value: (values?.[level.key] as number) || 0,
				level_1,
				level_2,
				level_3,
			});
		});
		return personalityTargets;
	}

	calculateCultureFits({
		agreeableness,
		conscientiousness,
		neuroticism,
		extroversion,
		openness,
		postDescriptions,
	}: {
		agreeableness: number;
		conscientiousness: number;
		neuroticism: number;
		extroversion: number;
		openness: number;
		postDescriptions: PostDescription[];
	}) {
		agreeableness = Number(agreeableness);
		conscientiousness = Number(conscientiousness);
		neuroticism = Number(neuroticism);
		extroversion = Number(extroversion);
		openness = Number(openness);
		if (agreeableness < 1) {
			agreeableness = agreeableness * 100;
		}
		if (conscientiousness < 1) {
			conscientiousness = conscientiousness * 100;
		}
		if (extroversion < 1) {
			extroversion = extroversion * 100;
		}
		if (openness < 1) {
			openness = openness * 100;
		}
		if (neuroticism < 1) {
			neuroticism = neuroticism * 100;
		}
		const levels = this.getLevels({
			agreeableness,
			conscientiousness,
			neuroticism,
			extroversion,
			openness,
			postDescriptions,
		});
		const calculate = () => {
			const sum = Object.values({
				agreeableness,
				conscientiousness,
				extroversion,
				openness,
			}).reduce((totalValue: number, currentValue: number) => totalValue + currentValue, 0);
			const obj: { [key: string]: string | number } = {
				...levels,
				team_orientation:
					levels.extroversion === INVIEWS_LEVEL.HIGH
						? this.randomHigh(extroversion, sum)
						: this.randomLow(extroversion, sum),
				stability:
					levels.openness === INVIEWS_LEVEL.MID || levels.openness === INVIEWS_LEVEL.LOW
						? this.randomHigh(openness, sum)
						: this.randomLow(openness, sum),
				supportiveness:
					levels.agreeableness === INVIEWS_LEVEL.HIGH
						? this.randomHigh(agreeableness, sum)
						: this.randomLow(agreeableness, sum),
				innovation:
					levels.openness === INVIEWS_LEVEL.HIGH
						? this.randomHigh(openness, sum)
						: this.randomLow(openness, sum),
				competition:
					levels.agreeableness === INVIEWS_LEVEL.MID || levels.agreeableness === INVIEWS_LEVEL.LOW
						? this.randomHigh(agreeableness, sum)
						: this.randomLow(agreeableness, sum),
				attention_for_detail:
					levels.conscientiousness === INVIEWS_LEVEL.HIGH
						? this.randomHigh(conscientiousness, sum)
						: this.randomLow(conscientiousness, sum),
				outcome_orientation:
					levels.conscientiousness === INVIEWS_LEVEL.HIGH
						? this.randomHigh(conscientiousness, sum)
						: this.randomLow(conscientiousness, sum),
			};
			return obj;
		};
		return calculate();
	}

	levelComparison({
		value,
		level_1,
		level_2,
		level_3,
	}: {
		value: number;
		level_1: number;
		level_2: number;
		level_3: number;
	}): string {
		if ((Number(value) >= 0 && Number(value) <= Number(level_1)) || Number(value) === 0) {
			return INVIEWS_LEVEL.LOW;
		} else if (Number(value) > Number(level_1) && Number(value) <= Number(level_2)) {
			return INVIEWS_LEVEL.MID;
		} else if (Number(value) > Number(level_2) && Number(value) <= Number(level_3)) {
			return INVIEWS_LEVEL.HIGH;
		}
		return INVIEWS_LEVEL.VERY_HIGH;
	}

	checkSubscription(subscription: InviewsSubscription): boolean {
		const currentDate = new Date();
		currentDate.setHours(3, 0, 0, 0);
		return !!(
			!subscription.suspend &&
			(!subscription.end_date || (subscription.end_date && new Date(subscription.end_date) >= currentDate)) &&
			(subscription.no_of_credits > subscription.used_credits || subscription.no_of_credits === 0)
		);
	}

	showInActiveToastMessage(): void {
		this.toastService.show(this.translateService.instant('inviews.inactive_error'), {
			classname: 'bg-danger text-light',
			delay: TOAST_DEFAULT_DELAY,
		});
	}
}
