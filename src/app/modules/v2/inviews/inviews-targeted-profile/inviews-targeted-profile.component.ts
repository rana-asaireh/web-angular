import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import {
	CULTURE_FITS,
	INVIEWS_LEVEL,
	INVIEWS_TRAITS_TYPES,
	MILITARY_TRAITS_LEVELS_DEFAULTS,
	TEST_PASS_PERCENTAGE_DEFAULT_VALUE,
} from '@shared/constants/inviews';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import {
	InviewsTargetedProfileGetModel,
	InviewsTargetedProfileItems,
	InviewsType,
	PostDescription,
} from '@shared/models/inviews.model';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { InviewsService } from '@v2/inviews/services/inviews.service';

@Component({
	selector: 'hyr-inviews-targeted-profile',
	templateUrl: './inviews-targeted-profile.component.html',
	styleUrls: ['./inviews-targeted-profile.component.scss'],
})
export class InviewsTargetedProfileComponent implements OnInit {
	formGroup = new FormGroup({});
	inviewsId = '';
	keyReference = 0;
	jobTitle: DynamicInput = {
		key: 'name',
		label: 'inviews.targeted_profile_name',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: { exists: true },
	};
	inviewsType: DynamicInput = {
		key: 'target_profile_type',
		label: 'inviews.inviews_type',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: { exists: true },
		options: [],
	};
	testPassPercentage: DynamicInput = {
		key: 'test_pass_percentage',
		label: 'inviews.test_pass_percentage',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: { isFloat: true, isInteger: true, exists: true, min: 0, max: 100 },
	};

	CULTURE_FITS = CULTURE_FITS;
	PROFESSIONAL_INVIEWS_TYPE = INVIEWS_TRAITS_TYPES.PROFESSIONALS;
	calculation!: { [key: string]: string | number | INVIEWS_LEVEL };
	INVIEWS_LEVEL = INVIEWS_LEVEL;
	inviewsLoaded = false;
	inviewsTypes: InviewsType[] = [];
	currentLanguage = '';
	postDescriptions: PostDescription[] = [];
	selectedInviewsType!: InviewsType;
	withWeightInput = false;
	withTestPassPercentageInput = false;

	constructor(
		public translateService: TranslateService,
		public activeModal: NgbActiveModal,
		public inviewsService: InviewsService,
		public currentUserService: CurrentUserService,
		public websiteSettingsService: WebsiteSettingsService,
		public activatedRoute: ActivatedRoute,
		private toastService: ToastService,
		private translationService: TranslateService,
		private router: Router,
		private getFieldTranslation: getFieldTranslationPipe,
	) {
		this.inviewsId = this.activatedRoute.snapshot?.paramMap?.get('id') || '';
	}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage();
		this.loadInviewsTypes();
	}

	loadInviewsData(): void {
		if (this.inviewsId) {
			this.inviewsService
				.getOneTargetedProfile({ inviewsJobId: this.inviewsId })
				.subscribe((targetProfile: InviewsTargetedProfileGetModel) => {
					this.loadDataFromSelectedInviewsType({
						selectedInviewsTypeId: targetProfile.target_profile_type as string,
						targetProfile,
					});
				});
		}
	}

	patchFormValues({
		name,
		items,
		target_profile_type,
		test_pass_percentage = undefined,
	}: InviewsTargetedProfileGetModel): void {
		const itemObject: { [key: string]: number | undefined } = {};
		Object.entries(items).forEach(item => {
			itemObject[item[0]] = item[1].value;
			itemObject[item[0] + 'Weight'] = item[1]?.weight;
		});

		this.formGroup.patchValue({ name, target_profile_type, test_pass_percentage, ...itemObject });
	}

	loadDataFromSelectedInviewsType({
		selectedInviewsTypeId,
		targetProfile = undefined,
	}: {
		selectedInviewsTypeId: string;
		targetProfile?: InviewsTargetedProfileGetModel;
	}): void {
		if (this.selectedInviewsType) {
			this.removeFormControls();
		}

		this.selectedInviewsType = this.inviewsTypes.find(({ _id }) => _id === selectedInviewsTypeId) as InviewsType;
		this.updateInviewsFieldsToPrefrences();
		if (this.selectedInviewsType) {
			this.postDescriptions = [];
			this.loadInviewsDescription({ targetProfile });
		}
	}

	loadInviewsDescription({ targetProfile }: { targetProfile?: InviewsTargetedProfileGetModel }): void {
		this.postDescriptions = [];
		this.inviewsService
			.getDescriptionFromInviewsType({ type: this.selectedInviewsType.key, language: this.currentLanguage })
			.subscribe(postDescriptions => {
				this.postDescriptions = postDescriptions;
				this.patchTargetProfileValues({ targetProfile });
			});
	}

	patchTargetProfileValues({ targetProfile }: { targetProfile?: InviewsTargetedProfileGetModel }): void {
		setTimeout(() => {
			if (targetProfile) {
				this.patchFormValues(targetProfile);
			} else if (this.selectedInviewsType.key === INVIEWS_TRAITS_TYPES.MILITARY) {
				this.loadInviewsMilitaryTraitsDefaultValues();
			}
			this.calculateTargetProfilesOnChange();
		});
	}

	loadInviewsMilitaryTraitsDefaultValues(): void {
		const inviewsFormValues: { [key: string]: number } = {};
		Object.entries(MILITARY_TRAITS_LEVELS_DEFAULTS).forEach(trait => {
			inviewsFormValues[trait[0]] = trait[1].value;
			inviewsFormValues[this.inviewsService.getInviewsWeightInputKey({ key: trait[0] })] = trait[1].weight;
		});
		inviewsFormValues[this.testPassPercentage.key] = TEST_PASS_PERCENTAGE_DEFAULT_VALUE;
		this.formGroup.patchValue(inviewsFormValues);
	}

	removeFormControls(): void {
		Object.keys(this.formGroup.controls)
			.filter(key => !['name', 'target_profile_type'].includes(key))
			.forEach(key => this.formGroup.removeControl(key));
	}

	updateInviewsFieldsToPrefrences(): void {
		const preferences = this.selectedInviewsType.preferences;
		this.withTestPassPercentageInput = preferences.test_pass_percentage;
		this.withWeightInput = preferences.weight;
	}

	loadInviewsTypes(): void {
		this.inviewsService.getInviewsTypes().subscribe(data => {
			this.inviewsTypes = data.docs;
			this.inviewsType.options = this.inviewsTypes.map(doc => {
				return { _id: doc._id, option: this.getFieldTranslation.transform(doc) };
			});
			this.keyReference = Math.random();
			this.inviewsId ? this.loadInviewsData() : this.initializeInviewsProfileType();
		});
	}

	initializeInviewsProfileType(): void {
		this.selectedInviewsType = this.inviewsTypes.find(
			inviewsType => inviewsType.key === INVIEWS_TRAITS_TYPES.PROFESSIONALS,
		) as InviewsType;
		const professionalTypeId = this.selectedInviewsType._id;

		this.formGroup.patchValue({ target_profile_type: professionalTypeId });
		this.loadDataFromSelectedInviewsType({ selectedInviewsTypeId: professionalTypeId as string });
	}

	get values() {
		return this.formGroup.value;
	}

	calculateTargetProfilesOnChange(): void {
		if (this.postDescriptions) {
			if (this.selectedInviewsType.key === INVIEWS_TRAITS_TYPES.PROFESSIONALS) {
				const { agreeableness, conscientiousness, neuroticism, extroversion, openness } = this.values;
				this.calculation = this.inviewsService.calculateCultureFits({
					agreeableness,
					conscientiousness,
					neuroticism,
					extroversion,
					openness,
					postDescriptions: this.postDescriptions,
				});
			} else {
				this.calculation = this.inviewsService.getInviewsLevels({
					values: this.fillInviewsValues(),
					postDescriptions: this.postDescriptions,
				});
			}
		}
	}

	fillInviewsValues(): { [key: string]: number } {
		const inviewsValuesObject: { [key: string]: number } = {};
		this.postDescriptions.forEach(postDescription => {
			inviewsValuesObject[postDescription.key] = this.values[postDescription.key];
		});
		return inviewsValuesObject;
	}

	fillInviewsValuesForSubmitting(): InviewsTargetedProfileItems {
		const inviewsValues: InviewsTargetedProfileItems = {};
		const hasInviewsTypeWeight = this.selectedInviewsType?.preferences?.weight;
		this.postDescriptions.forEach(postDescription => {
			inviewsValues[postDescription.key] = {
				value: +this.values[postDescription.key],
				...(hasInviewsTypeWeight && {
					weight: +this.values?.[this.inviewsService.getInviewsWeightInputKey({ key: postDescription.key })],
				}),
			};
		});
		return inviewsValues;
	}

	submit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			const formData = this.formGroup.value;
			const body = {
				name: formData.name,
				items: this.fillInviewsValuesForSubmitting(),
				target_profile_type: this.selectedInviewsType._id,
				...(this.withTestPassPercentageInput && { test_pass_percentage: +formData.test_pass_percentage }),
			};
			this.inviewsId
				? this.inviewsService.updateTargetedProfile({ id: this.inviewsId, body }).subscribe(() => {
						this.toastService.show(
							this.translationService.instant('inviews.targeted_profile_updated_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.router.navigate(['/admin/inviews']);
				  })
				: this.inviewsService.createTargetedProfile({ body }).subscribe(() => {
						this.toastService.show(
							this.translationService.instant('inviews.targeted_profile_created_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.router.navigate(['/admin/inviews']);
				  });
		}
	}

	goBack(): void {
		this.router.navigate(['/admin/inviews']);
	}
}
