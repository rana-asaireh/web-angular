import { Component, ContentChild, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ActionsSheetModalComponent } from '@shared/components/hyr-ui/components/actions-sheet-modal/actions-sheet-modal.component';
import { SheetModalActionsList } from '@shared/models/actions-sheet-modal';
import { Applicant } from '@shared/models/applicant';
import { ApplicantAction } from '@shared/models/applicant-action';

@Component({
	selector: 'hyr-job-render-action',
	templateUrl: './job-render-action.component.html',
	styleUrls: ['./job-render-action.component.scss'],
})
export class JobRenderActionComponent {
	@Input() actions?: SheetModalActionsList | ApplicantAction[];
	@Input() applicantData!: Applicant;
	@Input() collapseOn = 'lg';
	@Input() primaryActions?: SheetModalActionsList | ApplicantAction[];
	@Output() actionClicked = new EventEmitter();
	@ContentChild('jobRenderActionsTemplate') itemTemplateRef!: TemplateRef<any>;

	constructor(private modalService: NgbModal) {}

	openActionsModal(): void {
		const modalReference = this.modalService.open(ActionsSheetModalComponent);
		modalReference.componentInstance.actionsList = this.actions;
		modalReference.componentInstance.actionClicked.subscribe(($event: any) => {
			this.actionClicked.emit($event.action);
		});
	}
}
