import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Profile } from '@shared/models/profile.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { SocialMediaService } from './social-media.service';

@Component({
	selector: 'hyr-social-media-form',
	templateUrl: './social-media-form.component.html',
	styleUrls: ['./social-media-form.component.scss'],
})
export class SocialMediaFormComponent implements OnInit {
	@Input() formGroup = new FormGroup({});
	@Input() formData!: Profile;

	socialMediaDropDown?: InputBase<string[]>;

	selectedSocials: string[] = [];
	allSocialMedia: { key: string; icon: string; input: DynamicInput }[] = [];

	constructor(private socialInputsGenerator: SocialMediaService, private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		this.getAllSocialMedia();
		this.getSocialMediaDropdownInput();
		this.addSocialMediaDropDownToFoumGroup();
		this.fillFormControlValues();
	}

	getAllSocialMedia(): void {
		this.allSocialMedia = this.socialInputsGenerator.generateSocialMediaSchemas({ formData: this.formData });
	}

	getSocialMediaDropdownInput(): void {
		this.socialMediaDropDown = this.socialInputsGenerator.getSocialMediaDropdownInput({
			value: this.selectedSocials,
		});
	}

	addSocialMediaDropDownToFoumGroup(): void {
		if (this.socialMediaDropDown) {
			this.formGroup.addControl(
				'social_media',
				this.inputsGenerator.generateFormControl(this.socialMediaDropDown),
			);
		}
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
			}
		});
	}
}
