import { TranslateService } from '@ngx-translate/core';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ShowMoreModaList } from '@shared/models/show-more-modal-model';

@Component({
	selector: 'hyr-show-more-modal',
	templateUrl: './user-modal.component.html',
	styleUrls: ['./user-modal.component.scss'],
})
export class ShowMoreModalComponent implements OnInit {
	@Input() title!: string;
	@Input() items!: ShowMoreModaList;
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
