import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { Component, Input, OnInit } from '@angular/core';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { SOCIAL_MEDIA_REGEX } from '@shared/constants/general';

@Component({
	selector: 'hyr-social-media-form',
	templateUrl: './social-media-form.component.html',
	styleUrls: ['./social-media-form.component.scss'],
})
export class SocialMediaFormComponent implements OnInit {
	@Input() formGroup = new FormGroup({});
	@Input() formData = [];

	socialMedia: InputBase<string> = new Dropdown({
		key: 'social_media',
		label: 'social media',
		options: [
			{
				id: 1,
				key: 'facebook_url',
				value: 'job_seeker.facebook_url',
			},
			{
				id: 2,
				key: 'linkedin_url',
				value: 'job_seeker.linkedin_url',
			},
			{
				id: 3,
				key: 'twitter_url',
				value: 'job_seeker.twitter_url',
			},
			{
				id: 4,
				key: 'skype_id',
				value: 'job_seeker.skype',
			},
		],
	});

	facebookUrl: InputBase<string> = new TextBox({
		key: 'facebook_url',
		value: '',
		type: 'text',
		label: 'job_seeker.facebook_url',
		placeholder: 'job_seeker.facebook_url_placeholder',
		validation: {
			required: false,
			pattern: SOCIAL_MEDIA_REGEX.FACEBOOK,
		},
		config: {
			custom_error_msg: [''],
			hideTopLabel: true,
			custom_hint: 'job_seeker.example_facebook_url',
		},
	});

	linkedin: InputBase<string> = new TextBox({
		key: 'linkedin_url',
		value: '',
		type: 'text',
		label: 'job_seeker.linkedin_url',
		placeholder: 'job_seeker.linkedin_url_placeholder',
		validation: {
			required: false,
			pattern: SOCIAL_MEDIA_REGEX.LINKEDIN,
		},
		config: {
			custom_error_msg: [''],
			hideTopLabel: true,
			custom_hint: 'job_seeker.example_linked_in_url',
		},
	});

	twitter: InputBase<string> = new TextBox({
		key: 'twitter_url',
		value: '',
		type: 'text',
		label: 'job_seeker.twitter_url',
		placeholder: 'job_seeker.twitter_url_placeholder',
		validation: {
			required: false,
			pattern: SOCIAL_MEDIA_REGEX.TWITTER,
		},
		config: {
			custom_error_msg: [''],
			hideTopLabel: true,
			custom_hint: 'job_seeker.example_twitter_url',
		},
	});
	skype: InputBase<string> = new TextBox({
		key: 'skype_id',
		value: '',
		type: 'text',
		label: 'job_seeker.skype',
		placeholder: 'job_seeker.skype_url_placeholder',
		validation: {
			required: false,
			pattern: SOCIAL_MEDIA_REGEX.SKYPE,
		},
		config: {
			custom_error_msg: [''],
			hideTopLabel: true,
			custom_hint: 'job_seeker.example_skype_url',
		},
	});
	selectedSocials: any[] = [];
	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		this.formGroup.addControl('social_media', this.inputsGenerator.generateFormControl(this.socialMedia));
		this.formGroup.addControl('facebook_url', this.inputsGenerator.generateFormControl(this.facebookUrl));
		this.formGroup.addControl('twitter_url', this.inputsGenerator.generateFormControl(this.twitter));
		this.formGroup.addControl('linkedin_url', this.inputsGenerator.generateFormControl(this.linkedin));
		this.formGroup.addControl('skype_id', this.inputsGenerator.generateFormControl(this.skype));
	}

	changed(event: any): void {
		if (!this.selectedSocials.includes(event.id)) {
			this.selectedSocials.push(event.id);
		}
	}

	remove(id: any): void {
		this.selectedSocials = this.selectedSocials.filter(item => item !== id);
		this.formGroup.get(id)?.setValue('');
	}

	checkIfExists(id: string): boolean {
		if (this.formGroup.get(id)?.value || this.selectedSocials.includes(id)) {
			return true;
		}
		return false;
	}
}
