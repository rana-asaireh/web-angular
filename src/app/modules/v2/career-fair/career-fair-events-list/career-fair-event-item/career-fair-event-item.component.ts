import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ActionsSheetModalComponent } from '@shared/components/hyr-ui/components/actions-sheet-modal/actions-sheet-modal.component';
import { CareerFairEvent } from '@shared/models/career-fair-event.model';
import { FilesService } from '@shared/services/files.service';
import { QrCodeModalComponent } from '@v2/career-fair/qr-code-modal/qr-code-modal.component';
import { SheetModalActionItem } from '@shared/models/actions-sheet-modal';
import { CopyUrlModalComponent } from '@v2/career-fair/copy-url-modal/copy-url-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-career-fair-event-item',
	templateUrl: './career-fair-event-item.component.html',
	styleUrls: ['./career-fair-event-item.component.scss'],
})
export class CareerFairEventItemComponent implements OnInit {
	@Input() event!: CareerFairEvent;
	@Input() canUpdate = false;
	@Input() canDelete = false;
	@Input() showDeleteButton = true;
	@Input() canViewDetails = false;
	@Input() isShowDetails = false;
	@Output() deleteClicked: EventEmitter<CareerFairEvent> = new EventEmitter();
	eventImage: SafeUrl | undefined = undefined;
	eventImageError = false;
	isCopied = false;
	actions!: SheetModalActionItem[];
	countryAndCity = '';
	language = '';

	CareerFairEventActions = {
		openQrCodeModal: () => this.openQrCodeModal(),
		copyLink: () => this.copyLink(),
		updateEvent: () => this.updateEvent(),
		openDetails: () => this.openDetails(),
		deleteEvent: () => this.deleteEvent(),
	};

	constructor(
		private router: Router,
		private filesService: FilesService,
		private sanitizer: DomSanitizer,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.getProfileImage();
		this.generateActions();
		this.countryAndCity = `${this.event?.country?.job_post}${this.translateService.instant('others.comma_v3')}${
			this.event?.city?.job_post
		}`;
		this.language = this.currentUserService.getCurrentLanguage()?.toUpperCase();
	}

	updateEvent(): void {
		this.router.navigate([`/admin/career-fair-events/update/${this.event._id}`]);
	}

	openDetails(): void {
		this.router.navigate([`/admin/career-fair-events/details/${this.event._id}`]);
	}

	deleteEvent(): void {
		this.deleteClicked.emit(this.event);
	}

	getProfileImage(): void {
		if (this.event?.image) {
			this.filesService.getFile(this.event?.image).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.eventImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}

	copyLink(): void {
		const modalReference = this.modalService.open(CopyUrlModalComponent, {
			centered: true,
		});
		modalReference.componentInstance.url = this.event?.link;
	}

	openQrCodeModal(): void {
		const modalReference = this.modalService.open(QrCodeModalComponent, {
			centered: true,
		});
		modalReference.componentInstance.qrdata = this.event?.link;
	}

	openActionsModal(): void {
		const modalReference = this.modalService.open(ActionsSheetModalComponent);
		modalReference.componentInstance.actionsList = this.actions.filter(action => action.isAllowed);
		modalReference.componentInstance.actionClicked.subscribe(({ action }: { action: SheetModalActionItem }) => {
			this.CareerFairEventActions[action.key]?.();
		});
	}

	generateActions(): void {
		this.actions = [
			{
				key: 'openQrCodeModal',
				label: 'career_fair_events.download_qr_code',
				icon: 'ri-qr-code-line',
				isAllowed: !!this.event?.link && !this.event.deleted,
			},
			{
				key: 'copyLink',
				label: 'others.copy_url',
				icon: 'ri-link',
				isAllowed: !!this.event?.link && !this.event.deleted,
			},
			{
				key: 'updateEvent',
				label: 'others.update',
				icon: 'ri-pencil-fill',
				isAllowed: !this.event.deleted && this.canUpdate,
			},
			{
				key: 'openDetails',
				label: 'others.view_details',
				icon: 'ri-eye-fill',
				isAllowed: !this.event.deleted && this.canViewDetails,
			},
			{
				key: 'deleteEvent',
				label: this.event.deleted ? 'others.restore' : 'others.delete',
				icon: this.event.deleted ? 'ri-history-fill' : 'ri-delete-bin-fill',
				isAllowed: this.canDelete && this.showDeleteButton,
				buttonType: this.event.deleted ? 'btn-outline-dark' : 'btn-outline-danger',
			},
		];
	}
}
