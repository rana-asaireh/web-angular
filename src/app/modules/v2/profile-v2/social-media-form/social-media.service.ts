import { Injectable } from '@angular/core';
import { PROFILE_SOCIAL_MEDIA, SOCIAL_MEDIA_REGEX } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Profile } from '@shared/models/profile.model';

@Injectable({
	providedIn: 'root',
})
export class SocialMediaService {
	socialMediaInputData: Record<string, { label: string; pattern: RegExp }> = {
		facebook_url: {
			label: 'job_seeker.facebook_url',
			pattern: SOCIAL_MEDIA_REGEX.FACEBOOK,
		},
		linkedin_url: {
			label: 'job_seeker.linkedin_url',
			pattern: SOCIAL_MEDIA_REGEX.LINKEDIN,
		},
		twitter_url: {
			label: 'job_seeker.twitter_url',
			pattern: SOCIAL_MEDIA_REGEX.TWITTER,
		},
		microsoft_teams_url: {
			label: 'job_seeker.microsoft_teams_url',
			pattern: SOCIAL_MEDIA_REGEX.MICROSOFT_TEAMS,
		},
	};

	generateSocialMediaInputsData({
		formData,
	}: {
		formData: Profile;
	}): { inputs: { key: string; icon: string; input: DynamicInput }[]; selectedSocials: string[] } {
		const selectedSocials: string[] = [];
		const inputs = Object.values(PROFILE_SOCIAL_MEDIA).map(({ key, icon }) => {
			const sociaMediaInputAnswer = formData[key];
			if (sociaMediaInputAnswer) {
				selectedSocials.push(key);
			}
			console.log(PROFILE_SOCIAL_MEDIA, key);
			return {
				key,
				icon,
				input: this.createSocialMediaInputSchema({
					key,
					pattern: this.socialMediaInputData[key].pattern,
					label: this.socialMediaInputData[key].label,
					answer: sociaMediaInputAnswer || [],
				}),
			};
		});
		return { inputs, selectedSocials };
	}

	createSocialMediaInputSchema({
		key,
		pattern,
		label,
		answer,
	}: {
		key: string;
		pattern: RegExp;
		label: string;
		answer: string[];
	}): DynamicInput {
		return {
			key,
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			label,
			placeholder: 'job_seeker.https',
			answer,
			validations: {
				exists: false,
				pattern,
			},
			config: {
				hideTopLabel: true,
				removeControllerOnDestroy: true,
			},
		};
	}

	getSocialMediaDropDownOptions(): { _id: string; option: string }[] {
		return Object.entries(this.socialMediaInputData).map(([key, { label }]) => {
			return {
				_id: key,
				option: label,
			};
		});
	}

	getSocialMediaDropdownInput({ answer }: { answer: string[] }): DynamicInput {
		const options = this.getSocialMediaDropDownOptions();

		return {
			key: 'social_media',
			label: 'job_seeker.select_social_media',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options,
			config: { multiple: true },
			answer,
		};
	}
}
