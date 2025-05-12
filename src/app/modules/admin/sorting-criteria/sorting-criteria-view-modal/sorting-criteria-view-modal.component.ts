import { Component, Input } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { SortingCriteriaModel } from '@shared/models/sorting-criteria.model';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-sorting-criteria-view-modal',
	templateUrl: './sorting-criteria-view-modal.component.html',
	styleUrls: ['./sorting-criteria-view-modal.component.scss'],
})
export class SortingCriteriaViewModalComponent {
	@Input() sortingCriterias: SortingCriteriaModel[] = [];
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.detailed_matching_criteria',
		submitLabel: 'others.update',
		isSubmitButtonShown: false,
	};
}
