import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { SortingCriteriaService } from '../sorting-criteria.service';
import { SortingCriteriaModel } from '@shared/models/sorting-criteria.model';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-sorting-criteria-modal',
	templateUrl: './sorting-criteria-modal.component.html',
	styleUrls: ['./sorting-criteria-modal.component.scss'],
})
export class SortingCriteriaModalComponent {
	@Input() formGroup = new FormGroup({});
	@Input() jobId = '';
	@Input() selectedCriteriasList!: SortingCriteriaModel[];
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	isSubmitDisabled = false;
	modalSchema: ModalWrapper = {
		title: 'settings.sorting_criteria.sorting_criteria',
		submitLabel: 'others.update',
		isSubmitButtonDisabled: this.isSubmitDisabled,
		isCloseButtonShown: false,
	};

	constructor(
		private translate: TranslateService,
		private toastService: ToastService,
		private sortingCriteriaService: SortingCriteriaService,
	) {}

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

			this.sortingCriteriaService.submitJobCriteriaList({ selectedCriterias, jobId: this.jobId }).subscribe(
				() => {
					this.isSubmitDisabled = false;
					this.toastService.show(
						this.translate.instant('settings.sorting_criteria.scoring_criterias_successfully_updated'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.closeModal.emit();
				},
				() => {
					this.isSubmitDisabled = false;
				},
			);
		}
	}
}
