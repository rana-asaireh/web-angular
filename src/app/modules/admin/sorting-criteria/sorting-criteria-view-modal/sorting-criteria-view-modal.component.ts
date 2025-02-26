import { Component, Input } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { SortingCriteriaModel } from '@shared/models/sorting-criteria.model';

@Component({
	selector: 'hyr-sorting-criteria-view-modal',
	templateUrl: './sorting-criteria-view-modal.component.html',
	styleUrls: ['./sorting-criteria-view-modal.component.scss'],
})
export class SortingCriteriaViewModalComponent {
	@Input() sortingCriterias: SortingCriteriaModel[] = [];
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.detailed_matching_criteria',
		submitLabel: 'others.update',
		isSubmitButtonShown: false,
	};
}
