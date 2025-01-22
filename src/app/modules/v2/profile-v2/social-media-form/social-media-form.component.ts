import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Profile } from '@shared/models/profile.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { PROFILE_SOCIAL_MEDIA } from '@shared/constants/general';
import { SocialMediaFormService } from './social-media-form.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-social-media-form',
	templateUrl: './social-media-form.component.html',
	styleUrls: ['./social-media-form.component.scss'],
})
export class SocialMediaFormComponent implements OnInit {
	@Input() formGroup = new FormGroup({});
	@Input() formData!: Profile;

	socialMedia: InputBase<string[]> = new Dropdown({
		key: 'social_media',
		label: 'job_seeker.select_social_media',
		placeholder: 'others.select',
		options: [
			{
				id: 1,
				key: PROFILE_SOCIAL_MEDIA.FACEBOOK.key,
				value: 'job_seeker.facebook_url',
				disabled: false,
			},
			{
				id: 2,
				key: PROFILE_SOCIAL_MEDIA.LINKEDIN.key,
				value: 'job_seeker.linkedin_url',
				disabled: false,
			},
			{
				id: 3,
				key: PROFILE_SOCIAL_MEDIA.TWITTER.key,
				value: 'job_seeker.twitter_url',
				disabled: false,
			},
			{
				id: 4,
				key: PROFILE_SOCIAL_MEDIA.SKYPE.key,
				value: 'job_seeker.skype',
				disabled: false,
			},
		],
		config: {
			multiple: true,
		},
	});

	selectedSocials: string[] = [];
	allSocialMedia: { key: string; icon: string; input: DynamicInput }[] = [];

	constructor(
		private socialInputsGenerator: SocialMediaFormService,
		private inputsGenerator: InputsGeneratorService,
	) {}

	ngOnInit(): void {
		this.allSocialMedia = this.socialInputsGenerator.generateSocialMediaSchemas();
		this.socialMedia.value = this.selectedSocials;
		this.formGroup.addControl('social_media', this.inputsGenerator.generateFormControl(this.socialMedia));
		this.fillFormControlValues();
	}

	dropDownChange({ selectedSocialItems }: { selectedSocialItems: string[] }): void {
		this.selectedSocials = selectedSocialItems;
	}

	removeSocailMediaInput({ id }: { id: string }): void {
		this.selectedSocials = this.selectedSocials.filter(item => item !== id);
		this.formGroup.controls?.social_media?.patchValue(this.selectedSocials);
	}

	clearAllSocialInputs(): void {
		this.selectedSocials = [];
	}

	fillFormControlValues(): void {
		this.allSocialMedia.forEach(social => {
			const value = this.formData?.[social.key as keyof Profile];
			if (value) {
				this.selectedSocials.push(social.key);
				this.allSocialMedia.forEach(item => {
					if (item.key === social.key) {
						item.input.answer = value;
					}
				});
			}
		});
	}
}
