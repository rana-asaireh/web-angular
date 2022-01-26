import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Tag } from '@shared/models/tag.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-tags-content',
	templateUrl: './tags-content.component.html',
	styleUrls: ['./tags-content.component.scss'],
})
export class TagsContentComponent implements OnInit {
	@Input() tags: Tag[] | undefined;
	@Input() enableRemove = false;
	@Output() tagRemoved = new EventEmitter();
	currentUserType: string | null = '';

	constructor(
		public modalService: NgbModal,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.currentUserType = this.currentUserService.getUserType();
	}

	confirmRemoveTag($event: Tag): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			`talent_acquisition.are_you_sure_want_to_remove_this_tag`,
		);

		modal.result
			.then(() => {
				this.tagRemoved.emit($event);
			})
			.catch(() => {})
			.finally();
	}
}
