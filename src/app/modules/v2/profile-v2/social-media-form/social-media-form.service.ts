import { Injectable } from '@angular/core';
import { PROFILE_SOCIAL_MEDIA, SOCIAL_MEDIA_REGEX } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Injectable({
	providedIn: 'root',
})
export class SocialMediaFormService {
	socialIcons: Record<string, string> = {};

	constructor() {
		this.initializeSocialIcons();
	}

	initializeSocialIcons(): void {
		Object.values(PROFILE_SOCIAL_MEDIA).forEach(({ key, icon }) => {
			this.socialIcons[key] = icon;
		});
	}

	generateSocialMediaSchemas(): { key: string; icon: string; input: DynamicInput }[] {
		return this.getAllSchemas().map(social => {
			return {
				key: social.key,
				icon: this.socialIcons[social.key],
				input: social,
			};
		});
	}

	createSchema({ key, pattern, label }: { key: string; pattern: RegExp; label: string }): DynamicInput {
		return {
			key,
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			label,
			placeholder: 'job_seeker.https',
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

	getAllSchemas(): DynamicInput[] {
		return [
			this.createSchema({
				key: PROFILE_SOCIAL_MEDIA.FACEBOOK.key,
				pattern: SOCIAL_MEDIA_REGEX.FACEBOOK,
				label: 'job_seeker.facebook_url',
			}),
			this.createSchema({
				key: PROFILE_SOCIAL_MEDIA.LINKEDIN.key,
				pattern: SOCIAL_MEDIA_REGEX.LINKEDIN,
				label: 'job_seeker.linkedin_url',
			}),
			this.createSchema({
				key: PROFILE_SOCIAL_MEDIA.TWITTER.key,
				pattern: SOCIAL_MEDIA_REGEX.TWITTER,
				label: 'job_seeker.twitter_url',
			}),
			this.createSchema({
				key: PROFILE_SOCIAL_MEDIA.SKYPE.key,
				pattern: SOCIAL_MEDIA_REGEX.SKYPE,
				label: 'job_seeker.skype',
			}),
		];
	}
}
