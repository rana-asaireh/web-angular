import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Profile } from '@shared/models/profile.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { SocialMediaService } from './social-media.service';

@Component({
	selector: 'hyr-social-media-form',
	templateUrl: './social-media-form.component.html',
	styleUrls: ['./social-media-form.component.scss'],
})
export class SocialMediaFormComponent implements OnInit {
	@Input() formGroup = new FormGroup({});
	@Input() formData!: Profile;
	socialMediaDropDown?: DynamicInput;
	selectedSocials: string[] = [];
	socialMediaInputsSchema: { key: string; icon: string; input: DynamicInput }[] = [];

	constructor(private socialMediaService: SocialMediaService) {}

	ngOnInit(): void {
		this.getSocialMediaInputsSchema();
		this.getSocialMediaDropdownInput();
	}

	getSocialMediaInputsSchema(): void {
		const { inputs, selectedSocials } = this.socialMediaService.generateSocialMediaInputsData({
			formData: this.formData,
		});
		this.socialMediaInputsSchema = inputs;
		this.selectedSocials = selectedSocials;
	}

	getSocialMediaDropdownInput(): void {
		this.socialMediaDropDown = this.socialMediaService.getSocialMediaDropdownInput({
			answer: this.selectedSocials,
		});
	}

	socialMediaDropDownChange({ selectedSocialItems }: { selectedSocialItems: string[] }): void {
		this.selectedSocials = selectedSocialItems;
	}

	removeSocailMediaInput({ id }: { id: string }): void {
		this.selectedSocials = this.selectedSocials.filter(item => item !== id);
		this.formGroup.controls?.social_media?.patchValue(this.selectedSocials);
	}

	clearAllSocialInputs(): void {
		this.selectedSocials = [];
	}
}
