import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Tag } from '@shared/models/tag.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { USER_TYPES } from '@shared/constants/users';

@Component({
	selector: 'hyr-tags-content',
	templateUrl: './tags-content.component.html',
	styleUrls: ['./tags-content.component.scss'],
})
export class TagsContentComponent implements OnInit {
	@Input() tags: Tag[] | undefined;
	@Input() enableRemove = false;
	@Input() userType = this.currentUserService.getUserType();
	@Output() tagRemoved = new EventEmitter();
	USER_TYPES = USER_TYPES;
	constructor(
		public modalService: NgbModal,
		private translateService: TranslateService,
		public currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {}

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
