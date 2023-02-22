import { TranslateService } from '@ngx-translate/core';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ChipsTagsList } from '@shared/models/chips-tags-list-modal-model';

@Component({
	selector: 'hyr-chips-tags-list-modal',
	templateUrl: './chips-tags-list-modal.component.html',
	styleUrls: ['./chips-tags-list-modal.component.scss'],
})
export class ChipsTagsListModalComponent implements OnInit {
	@Input() title!: string;
	@Input() items!: ChipsTagsList;
	@Input() textColor!: string;
	@Input() bgColor!: string;
	@Output() itemClicked = new EventEmitter();
	@Output() iconClicked = new EventEmitter();
	@ViewChild('modal') modal: any;
	modalSchema!: ModalWrapper;

	constructor(public modalService: NgbModal, public translateService: TranslateService) {}

	ngOnInit(): void {
		this.modalSchema = {
			title: this.title,
			isSubmitButtonShown: false,
		};
	}

	showMoreClicked(): void {
		this.modalService.open(this.modal, { centered: true });
	}

	closeModalClicked(): void {
		this.modalService.dismissAll();
	}
}
