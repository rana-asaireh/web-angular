import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { INVIEWS_LEVEL } from '@shared/constants/inviews';
import {
	BigFiveMapper,
	InviewsInterviewResult,
	InviewsJob,
	InviewsJobDetails,
	InviewsJobResponse,
	InviewsJobView,
	InviewsLookup,
	InviewsStatusResponse,
	InviewsSubscription,
	InviewsTargetedProfile,
	InviewsTargetedProfileGetModel,
	InviewsTargetedProfiles,
	InvitationBody,
	InvitationResponse,
	TargetProfile,
} from '@shared/models/inviews.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Observable, map } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class InviewsService {
	constructor(private http: HttpClient, private websiteSettingsService: WebsiteSettingsService) {}

	createJob(body: InviewsJob[]): Observable<InviewsJobResponse[]> {
		return this.http.post<InviewsJobResponse[]>(apiPaths.integrations.inviews.createInviewsJob, body);
	}

	getJobs(): Observable<{ docs: InviewsJobView[] }> {
		return this.http.get<InviewsJobView[]>(apiPaths.integrations.inviews.getJobs).pipe(
			map(data => {
				return {
					docs: data,
				};
			}),
		);
	}

	getCountries(): Observable<InviewsLookup[]> {
		const apiLink = this.websiteSettingsService?.websiteSettings?.inviews_settings?.required_fields?.api_link;
		return this.http.get<InviewsLookup[]>(apiPaths.integrations.inviews.getCountries.replace('{api}', apiLink));
	}

	getCities(countryId: string): Observable<InviewsLookup[]> {
		const apiLink = this.websiteSettingsService?.websiteSettings?.inviews_settings?.required_fields?.api_link;
		return this.http.get<InviewsLookup[]>(
			apiPaths.integrations.inviews.getCities.replace('{api}', apiLink).replace('{countryId}', countryId),
		);
	}

	getSectors(): Observable<InviewsLookup[]> {
		const apiLink = this.websiteSettingsService?.websiteSettings?.inviews_settings?.required_fields?.api_link;
		return this.http.get<InviewsLookup[]>(apiPaths.integrations.inviews.getSectors.replace('{api}', apiLink));
	}

	getLanguages(): Observable<InviewsLookup[]> {
		const apiLink = this.websiteSettingsService?.websiteSettings?.inviews_settings?.required_fields?.api_link;
		return this.http.get<InviewsLookup[]>(apiPaths.integrations.inviews.getLanguages.replace('{api}', apiLink));
	}

	getBigFiveMapping(): Observable<BigFiveMapper> {
		const apiLink = this.websiteSettingsService?.websiteSettings?.inviews_settings?.required_fields?.api_link;
		return this.http.get<BigFiveMapper>(apiPaths.integrations.inviews.getBigFiveMappings.replace('{api}', apiLink));
	}

	checkInviewsSubsicription(): Observable<InviewsSubscription> {
		return this.http.get<InviewsSubscription>(apiPaths.integrations.inviews.inviewsSubscriptions);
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
		);
	}

	getInterviewResult(invitationId: string, job_id: string): Observable<InviewsInterviewResult> {
		return this.http.get<InviewsInterviewResult>(
			apiPaths.integrations.inviews.getInterviewResult
				.replace('{job_application}', invitationId)
				.replace('{job_id}', job_id),
		);
	}

	withdrawInvitation(data: { invitationId: string }): Observable<any> {
		return this.http.post(apiPaths.integrations.inviews.withdrawInvitation.replace('{id}', data.invitationId), {});
	}

	downloadInviewsReport(invitationId: string): Observable<Blob> {
		return this.http.get(apiPaths.integrations.inviews.downloadInviewsReport.replace('{id}', invitationId), {
			responseType: 'blob',
		});
	}

	getInviewsJobDetails(data: { inviewsJobId: string }): Observable<InviewsJobDetails> {
		return this.http.get<InviewsJobDetails>(
			apiPaths.integrations.inviews.inviewsJobDetails.replace('{id}', data.inviewsJobId),
		);
	}

	getTargetedProfiles(params?: { name: string; page: number; status: string }): Observable<InviewsTargetedProfiles> {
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

	private getLevels(
		agreeableness: number,
		conscientiousness: number,
		extroversion: number,
		neuroticism: number,
		openness: number,
		_levels: BigFiveMapper,
	): TargetProfile {
		/* eslint-disable */
		const {
			extroversion_low_min,
			extroversion_low_max,
			extroversion_Mid_min,
			extroversion_Mid_max,
			openness_low_min,
			openness_low_max,
			openness_Mid_min,
			openness_Mid_max,
			agreeableness_low_min,
			agreeableness_low_max,
			agreeableness_Mid_min,
			agreeableness_Mid_max,
			conscientiousness_low_min,
			conscientiousness_low_max,
			conscientiousness_Mid_min,
			conscientiousness_Mid_max,
			neuroticism_low_min,
			neuroticism_low_max,
			neuroticism_Mid_min,
			neuroticism_Mid_max,
		} = _levels;
		/* eslint-disable */
		return {
			extroversion: this.levelComparison(
				extroversion,
				extroversion_low_min,
				extroversion_low_max,
				extroversion_Mid_min,
				extroversion_Mid_max,
			),
			openness: this.levelComparison(
				openness,
				openness_low_min,
				openness_low_max,
				openness_Mid_min,
				openness_Mid_max,
			),
			agreeableness: this.levelComparison(
				agreeableness,
				agreeableness_low_min,
				agreeableness_low_max,
				agreeableness_Mid_min,
				agreeableness_Mid_max,
			),
			conscientiousness: this.levelComparison(
				conscientiousness,
				conscientiousness_low_min,
				conscientiousness_low_max,
				conscientiousness_Mid_min,
				conscientiousness_Mid_max,
			),
			neuroticism: this.levelComparison(
				neuroticism,
				neuroticism_low_min,
				neuroticism_low_max,
				neuroticism_Mid_min,
				neuroticism_Mid_max,
			),
		};
	}

	calculateCultureFits(
		agreeableness: number,
		conscientiousness: number,
		neuroticism: number,
		extroversion: number,
		openness: number,
		levels: BigFiveMapper,
	) {
		agreeableness = Number(agreeableness);
		conscientiousness = Number(conscientiousness);
		neuroticism = Number(neuroticism);
		extroversion = Number(extroversion);
		openness = Number(openness);
		if (agreeableness < 1) agreeableness = agreeableness * 100;
		if (conscientiousness < 1) conscientiousness = conscientiousness * 100;
		if (extroversion < 1) extroversion = extroversion * 100;
		if (openness < 1) openness = openness * 100;
		if (neuroticism < 1) neuroticism = neuroticism * 100;
		let _levels = this.getLevels(agreeableness, conscientiousness, extroversion, neuroticism, openness, levels);
		const calculate = () => {
			let sum = Object.values({
				agreeableness,
				conscientiousness,
				extroversion,
				openness,
			}).reduce((acc, curr) => acc + curr, 0);
			let obj: any = {
				..._levels,
				team_orientation:
					_levels.extroversion === INVIEWS_LEVEL.HIGH
						? this.randomHigh(extroversion, sum)
						: this.randomLow(extroversion, sum),
				stability:
					_levels.openness === INVIEWS_LEVEL.MID || _levels.openness === INVIEWS_LEVEL.LOW
						? this.randomHigh(openness, sum)
						: this.randomLow(openness, sum),
				supportiveness:
					_levels.agreeableness === INVIEWS_LEVEL.HIGH
						? this.randomHigh(agreeableness, sum)
						: this.randomLow(agreeableness, sum),
				innovation:
					_levels.openness === INVIEWS_LEVEL.HIGH
						? this.randomHigh(openness, sum)
						: this.randomLow(openness, sum),
				competition:
					_levels.agreeableness === INVIEWS_LEVEL.MID || _levels.agreeableness === INVIEWS_LEVEL.LOW
						? this.randomHigh(agreeableness, sum)
						: this.randomLow(agreeableness, sum),
				attention_for_detail:
					_levels.conscientiousness === INVIEWS_LEVEL.HIGH
						? this.randomHigh(conscientiousness, sum)
						: this.randomLow(conscientiousness, sum),
				outcome_orientation:
					_levels.conscientiousness === INVIEWS_LEVEL.HIGH
						? this.randomHigh(conscientiousness, sum)
						: this.randomLow(conscientiousness, sum),
			};
			return obj;
		};
		return calculate();
	}

	levelComparison(value: number, lowMin: number, lowMax: number, midMin: number, midMax: number): string {
		if ((Number(value) > Number(lowMin) && Number(value) <= Number(lowMax)) || Number(value) === 0) {
			return INVIEWS_LEVEL.LOW;
		} else if (Number(value) > Number(midMin) && Number(value) <= Number(midMax)) {
			return INVIEWS_LEVEL.MID;
		}
		return INVIEWS_LEVEL.HIGH;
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
}
