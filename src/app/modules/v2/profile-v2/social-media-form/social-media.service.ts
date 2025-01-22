import { Injectable } from '@angular/core';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { PROFILE_SOCIAL_MEDIA, SOCIAL_MEDIA_REGEX } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Profile } from '@shared/models/profile.model';

@Injectable({
	providedIn: 'root',
})
export class SocialMediaService {
	socialMediaSchemas: Record<string, { label: string; pattern: RegExp }> = {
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
		skype_id: {
			label: 'job_seeker.skype',
			pattern: SOCIAL_MEDIA_REGEX.SKYPE,
		},
	};
	generateSocialMediaSchemas({
		formData,
	}: {
		formData: Profile;
	}): { key: string; icon: string; input: DynamicInput }[] {
		return Object.values(PROFILE_SOCIAL_MEDIA).map(({ key, icon }) => {
			return {
				key,
				icon,
				input: this.createSchema({
					key,
					pattern: this.socialMediaSchemas[key].pattern,
					label: this.socialMediaSchemas[key].label,
					answer: formData[key as keyof Profile] || [],
				}),
			};
		});
	}

	createSchema({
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

	getSocialMediaDropdownInput({ value }: { value: string[] }): InputBase<string[]> {
		const options = Object.entries(this.socialMediaSchemas).map(([key, { label }], index) => {
			return {
				id: index + 1,
				key,
				value: label,
				disabled: false,
			};
		});

		return new Dropdown({
			key: 'social_media',
			label: 'job_seeker.select_social_media',
			placeholder: 'others.select',
			value,
			options,
			config: {
				multiple: true,
			},
		});
	}
}
