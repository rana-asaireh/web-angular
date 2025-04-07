import { Component, ContentChild, EventEmitter, Input, OnChanges, Output, TemplateRef } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ActionsSheetModalComponent } from '@shared/components/hyr-ui/components/actions-sheet-modal/actions-sheet-modal.component';
import { Applicant } from '@shared/models/applicant';
import { ApplicantAction } from '@shared/models/applicant-action';
import { SheetModalActionsList } from '@shared/models/actions-sheet-modal';

@Component({
	selector: 'hyr-job-render-action',
	templateUrl: './job-render-action.component.html',
	styleUrls: ['./job-render-action.component.scss'],
})
export class JobRenderActionComponent implements OnChanges {
	@Input() actions?: SheetModalActionsList | ApplicantAction[];
	@Input() applicantData!: Applicant;
	@Input() showOn = 'lg';
	@Input() primaryActions?: string[];
	@Output() actionClicked = new EventEmitter();
	@ContentChild('jobRenderActionsTemplate') itemTemplateRef!: TemplateRef<any>;
	filteredActions: SheetModalActionsList | ApplicantAction[] = [];
	constructor(private modalService: NgbModal) {}

	ngOnChanges() {
		if (this.primaryActions?.length && this.actions?.length) {
			this.removePrimaryActionsFromModalActions();
		}
	}

	removePrimaryActionsFromModalActions() {
		this.filteredActions = (this.actions as SheetModalActionsList & ApplicantAction[])?.filter(
			({ key }) => !this.primaryActions?.includes(key),
		);
	}

	openActionsModal(): void {
		const modalReference = this.modalService.open(ActionsSheetModalComponent);
		modalReference.componentInstance.actionsList = this.primaryActions?.length
			? this.filteredActions
			: this.actions;
		modalReference.componentInstance.actionClicked.subscribe(($event: any) => {
			this.actionClicked.emit($event.action);
		});
	}
}
