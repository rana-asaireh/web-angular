import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { Component, Input, OnInit } from '@angular/core';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Profile } from '@shared/models/profile.model';
import { PROFILE_SOCIAL_MEDIA } from '@shared/constants/general';
import { SOCIAL_MEDIA_REGEX } from '@shared/constants/general';

@Component({
	selector: 'hyr-social-media-form',
	templateUrl: './social-media-form.component.html',
	styleUrls: ['./social-media-form.component.scss'],
})
export class SocialMediaFormComponent implements OnInit {
	@Input() formGroup = new FormGroup({});
	@Input() formData!: Profile;

	socialMedia: InputBase<string> = new Dropdown({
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
			isWithClearAfterSelect: true,
		},
	});

	facebookUrl: InputBase<string> = new TextBox({
		key: PROFILE_SOCIAL_MEDIA.FACEBOOK.key,
		value: '',
		type: 'text',
		label: 'job_seeker.facebook_url',
		placeholder: 'job_seeker.https',
		validation: {
			required: false,
			pattern: SOCIAL_MEDIA_REGEX.FACEBOOK,
		},
		config: {
			hideTopLabel: true,
		},
	});

	linkedin: InputBase<string> = new TextBox({
		key: PROFILE_SOCIAL_MEDIA.LINKEDIN.key,
		value: '',
		type: 'text',
		label: 'job_seeker.linkedin_url',
		placeholder: 'job_seeker.https',
		validation: {
			required: false,
			pattern: SOCIAL_MEDIA_REGEX.LINKEDIN,
		},
		config: {
			hideTopLabel: true,
		},
	});

	twitter: InputBase<string> = new TextBox({
		key: PROFILE_SOCIAL_MEDIA.TWITTER.key,
		value: '',
		type: 'text',
		label: 'job_seeker.twitter_url',
		placeholder: 'job_seeker.https',
		validation: {
			required: false,
			pattern: SOCIAL_MEDIA_REGEX.TWITTER,
		},
		config: {
			hideTopLabel: true,
		},
	});
	skype: InputBase<string> = new TextBox({
		key: PROFILE_SOCIAL_MEDIA.SKYPE.key,
		value: '',
		type: 'text',
		label: 'job_seeker.skype',
		placeholder: 'job_seeker.https',
		validation: {
			required: false,
			pattern: SOCIAL_MEDIA_REGEX.SKYPE,
		},
		config: {
			hideTopLabel: true,
		},
	});
	selectedSocials: any[] = [];
	allSocialMedia: { key: string; icon: string; input: InputBase<any> }[] = [
		{
			key: this.facebookUrl.key,
			icon: PROFILE_SOCIAL_MEDIA.FACEBOOK.icon,
			input: this.facebookUrl,
		},
		{
			key: this.linkedin.key,
			icon: PROFILE_SOCIAL_MEDIA.LINKEDIN.icon,
			input: this.linkedin,
		},

		{
			key: this.twitter.key,
			icon: PROFILE_SOCIAL_MEDIA.TWITTER.icon,
			input: this.twitter,
		},
		{
			key: this.skype.key,
			icon: PROFILE_SOCIAL_MEDIA.SKYPE.icon,
			input: this.skype,
		},
	];
	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		this.formGroup.addControl('social_media', this.inputsGenerator.generateFormControl(this.socialMedia));
		this.formGroup.addControl('facebook_url', this.inputsGenerator.generateFormControl(this.facebookUrl));
		this.formGroup.addControl('twitter_url', this.inputsGenerator.generateFormControl(this.twitter));
		this.formGroup.addControl('linkedin_url', this.inputsGenerator.generateFormControl(this.linkedin));
		this.formGroup.addControl('skype_id', this.inputsGenerator.generateFormControl(this.skype));
		this.fillFormControlValues();
		this.initializeSelectedSocials();
	}

	changed(socialMediaID: string): void {
		if (!socialMediaID) {
			return;
		}
		this.selectedSocials.push(socialMediaID);
		this.handleSocialMediaOptions();
	}

	handleSocialMediaOptions(): void {
		this.socialMedia.options?.forEach(option => {
			option.disabled = this.selectedSocials.includes(option.key);
		});
	}
	initializeSelectedSocials(): void {
		this.allSocialMedia.forEach(social => {
			const value = this.formData?.[social.key];
			if (value) {
				this.selectedSocials.push(social.key);
			}
		});
	}
	remove(id: any): void {
		this.selectedSocials = this.selectedSocials.filter(item => item !== id);
		this.formGroup.get(id)?.setValue('');
		this.formGroup.get(id)?.markAsPristine();
		this.handleSocialMediaOptions();
	}

	fillFormControlValues(): void {
		this.allSocialMedia.forEach(social => {
			const value = this.formData?.[social.key];
			if (value) {
				this.formGroup.controls?.[social.key].patchValue(value);
			}
		});
	}
}
