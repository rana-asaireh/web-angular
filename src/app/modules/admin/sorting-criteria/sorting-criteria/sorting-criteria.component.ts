import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { SortingCriteriaService } from '../sorting-criteria.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { SortingCriteriaModel } from '@shared/models/sorting-criteria.model';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';

@Component({
	selector: 'hyr-sorting-criteria',
	templateUrl: './sorting-criteria.component.html',
	styleUrls: ['./sorting-criteria.component.scss'],
})
export class SortingCriteriaComponent implements OnInit {
	@Input() formGroup = new FormGroup({});
	@Input() selectedCriteriasList!: SortingCriteriaModel[];
	isSubmitDisabled = false;

	constructor(
		private translate: TranslateService,
		private toastService: ToastService,
		private sortingCriteriaService: SortingCriteriaService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		const currentLanguage = this.currentUserService.getCurrentLanguage();

		// wait translations till available
		this.translate.use(currentLanguage).subscribe(() => {
			this.getSelectedSortingCriterias();
		});
	}

	getSelectedSortingCriterias(): void {
		this.sortingCriteriaService.getSelectedCriteriaListItems().subscribe((data: SortingCriteriaModel[]) => {
			this.selectedCriteriasList = data;
		});
	}

	submitSortingCriteria(): void {
		if (this.sortingCriteriaService.validateScoringCriterias(this.formGroup.value.selected_criterias)) {
			this.isSubmitDisabled = true;
			const selectedCriterias = this.formGroup.value.selected_criterias.map(
				(selectedCriteria: { name: string; percent: string }) => {
					return {
						name: selectedCriteria.name,
						percent: +selectedCriteria.percent,
					};
				},
			);

			this.sortingCriteriaService.submitCriteriaList(selectedCriterias).subscribe(
				() => {
					this.isSubmitDisabled = false;
					this.toastService.show(
						this.translate.instant('settings.sorting_criteria.scoring_criterias_successfully_updated'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
				},
				() => {
					this.isSubmitDisabled = false;
				},
			);
		}
	}
}
