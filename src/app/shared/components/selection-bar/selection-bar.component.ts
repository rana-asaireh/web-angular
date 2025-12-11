import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ReasonForRejectionComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/reason-for-rejection/reason-for-rejection.component';
import { SelectionAction } from '@shared/models/applicant';
import { Stage } from '@shared/models/stages.model';
@Component({
	selector: 'hyr-selection-bar',
	templateUrl: './selection-bar.component.html',
	styleUrls: ['./selection-bar.component.scss'],
})
export class SelectionBarComponent implements OnInit, OnChanges {
	@Input() numberOfSelectedItems = 0;
	@Input() totalPages = 0;
	@Input() actions: SelectionAction[] = [];
	@Input() showSelectFirstPage = true;
	@Input() showSelectAllPages = true;
	@Input() canShowTooltip = true;
	@Input() form: FormGroup = new FormGroup({});
	@Input() fullWidth?: boolean;
	@Output() selectCurrentPage = new EventEmitter<{ checked: boolean }>();
	@Output() resetValues = new EventEmitter();
	@Output() selectAllPages = new EventEmitter<{ checked: boolean }>();
	@Output() actionSubmit = new EventEmitter<{ action: string; data: any }>();
	@Input() activeStage!: Stage;
	@Output() allPagesCheckboxChanged = new EventEmitter<boolean>();

	allSelected = false;
	selectFirstPage = new Checkbox({
		key: 'selectFirstPage',
		label: 'man_power_plan.select_current_page',
		value: false,
		config: {
			hideTopLabel: true,
			size: 'lg',
		},
	});

	selectAllPagesInput = new Checkbox({
		key: 'selectAllPagesInput',
		label: 'man_power_plan.select_all_pages',
		value: false,
		config: {
			hideTopLabel: true,
			size: 'lg',
		},
	});
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private modalService: NgbModal,
		private translate: TranslateService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.form.addControl('selectFirstPage', this.inputsGenerator.generateFormControl(this.selectFirstPage));
		this.form.addControl('selectAllPagesInput', this.inputsGenerator.generateFormControl(this.selectAllPagesInput));
		this.fillActions();
	}

	fillActions(): void {
		this.actions = this.actions.filter(
			action =>
				this.currentUserService.isSuperAdmin() ||
				this.currentUserService.isSiteEmployer() ||
				action?.roles?.every(role => this.currentUserService.hasFixedRole(role)) ||
				action?.permissions?.every(permission => this.currentUserService.hasPermission(permission)),
		);
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.actions?.currentValue) {
			this.fillActions();
		}
		const activeStagePreviousValue = changes?.activeStage?.previousValue;
		if (changes?.numberOfSelectedItems?.currentValue) {
			this.updateSelectionCounter();
		}
		if (
			(activeStagePreviousValue && activeStagePreviousValue._id !== this.activeStage._id) ||
			(this.selectFirstPage.value && !this.numberOfSelectedItems)
		) {
			this.resetView();
		}
	}

	updateSelectionCounter(): void {
		if (!this.numberOfSelectedItems) {
			this.selectFirstPage.label = 'man_power_plan.select_current_page';
		}
	}

	// preform an action on selected item
	performAction(action: SelectionAction): void {
		if (action?.showConfirmationDialog) {
			this.openActionConfirmationModal(action);
		} else if (action?.showRejectDialog) {
			this.openReasonForRejectionModal(action);
		} else {
			this.actionOnItem(action.key, {});
		}
	}

	actionOnItem(action: string, data: { reason?: string }): void {
		// on rejection data will contain { reason: string } otherwise empty {}
		this.actionSubmit.emit({ action, data });
	}

	resetView(): void {
		this.form?.controls?.selectFirstPage?.setValue(false);
		this.form?.controls?.selectAllPagesInput?.setValue(false);
		this.selectFirstPage.value = false;
		this.selectFirstPage.label = 'man_power_plan.select_current_page';
		this.numberOfSelectedItems = 0;
		this.allSelected = false;
		this.resetValues.emit();
		this.allPagesCheckboxChanged.emit(false);
	}

	openActionConfirmationModal(action: SelectionAction): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.componentInstance.body = this.translate.instant(action.confirmationLabel + '_multi');
		modalReference.result
			.then(() => {
				this.actionOnItem(action.key, {});
			})
			.catch(() => {});
	}

	openReasonForRejectionModal(action: SelectionAction): void {
		const form = new FormGroup({});
		const modal = this.modalService.open(ReasonForRejectionComponent, { centered: true });
		modal.componentInstance.form = form;
		modal.result
			.then(() => {
				this.actionOnItem(action.key, { reason: form.value.reason });
			})
			.catch(() => {});
	}

	checkboxUpdated(event: any): void {
		const checked = event.control.value;
		this.allSelected = false;
		this.selectFirstPage.value = checked;
		this.form.controls.selectFirstPage.setValue(checked);
		if (!event.control.selectAll) {
			this.selectCurrentPage.emit({ checked });
		}
		this.updateSelectionCounter();
		if (checked) {
			this.selectAllPagesInput.value = false;
			this.form.controls.selectAllPagesInput.setValue(false);
		}
		this.allPagesCheckboxChanged.emit(checked);
	}

	selectAllCheckboxUpdated(event: any): void {
		this.checkboxUpdated({ control: { value: false, selectAll: true } });
		this.allSelected = event.control.value;
		this.selectAllPagesInput.value = this.allSelected;
		this.selectAllPages.emit({ checked: this.allSelected });
	}
}
