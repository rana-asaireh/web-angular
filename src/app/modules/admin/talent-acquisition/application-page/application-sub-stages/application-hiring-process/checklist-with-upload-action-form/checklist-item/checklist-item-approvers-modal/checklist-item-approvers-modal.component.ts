import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { CHECKLIST_STATUS_CODE } from '@shared/constants/stages';
import { Approver } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-checklist-item-approvers-modal',
	templateUrl: './checklist-item-approvers-modal.component.html',
	styleUrls: ['./checklist-item-approvers-modal.component.scss'],
})
export class ChecklistItemApproversModalComponent implements OnInit {
	@Input() approvers: Approver[] = [];
	approverOrRejector: string[] = [];
	CHECKLIST_STATUS_CODE = CHECKLIST_STATUS_CODE;
	constructor(public translateService: TranslateService, public activeModal: NgbActiveModal) {}

	ngOnInit(): void {}
}
