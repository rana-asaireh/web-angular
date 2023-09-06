import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ActionsSheetModalComponent } from '@shared/components/hyr-ui/components/actions-sheet-modal/actions-sheet-modal.component';
import { CareerFairEvent } from '@shared/models/career-fair-event.model';
import { FilesService } from '@shared/services/files.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { QrCodeModalComponent } from '@v2/career-fair/qr-code-modal/qr-code-modal.component';
import { SheetModalActionItem, SheetModalActionsList } from '@shared/models/actions-sheet-modal';

@Component({
	selector: 'hyr-career-fair-event-item',
	templateUrl: './career-fair-event-item.component.html',
	styleUrls: ['./career-fair-event-item.component.scss'],
})
export class CareerFairEventItemComponent implements OnInit {
	@Input() event!: CareerFairEvent;
	@Input() canUpdate = false;
	@Input() canDelete = false;
	@Input() canViewDetails = false;
	@Input() showQRCode = true;
	@Output() deleteClicked: EventEmitter<CareerFairEvent> = new EventEmitter();
	eventImage: SafeUrl | undefined = undefined;
	eventImageError = false;
	isCopied = false;
	actions!: SheetModalActionsList;

	nominatedCandidateActions = {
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
		private toastService: ToastService,
		public modalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.getProfileImage();
		this.generateActions();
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
		if (this.isCopied) {
			return;
		}
		if (!this.event.link) {
			this.toastMessage({ message: 'others.unable_to_copy_text', type: 'bg-danger' });
			return;
		}
		navigator.clipboard
			.writeText(this.event.link)
			.then(() => {
				this.isCopied = true;
				this.toastMessage({ message: 'others.copied', type: 'bg-success' });
				setTimeout(() => {
					this.isCopied = false;
				}, 2000);
			})
			.catch(() => {
				this.toastMessage({ message: 'others.unable_to_copy_text', type: 'bg-danger' });
			});
	}

	toastMessage({ message, type = '' }: { message: string; type?: string }): void {
		this.toastService.show(message, {
			classname: `text-light ${type}`,
		});
	}

	openQrCodeModal(): void {
		const modalReference = this.modalService.open(QrCodeModalComponent, {
			centered: true,
		});
		modalReference.componentInstance.qrdata = this.event?.link;
	}

	openActionsModal(): void {
		const modalReference = this.modalService.open(ActionsSheetModalComponent);
		modalReference.componentInstance.actionsList = [...this.actions];
		modalReference.componentInstance.actionClicked.subscribe(({ action }: { action: SheetModalActionItem }) => {
			this.nominatedCandidateActions[action.key]?.();
		});
	}

	generateActions(): void {
		this.actions = [
			...(this.showQRCode && this.event?.link
				? [
						{
							key: 'openQrCodeModal',
							label: 'career_fair_events.copy_qr_code',
							icon: 'ri-qr-code-line',
						},
				  ]
				: []),
			...(this.canDelete
				? [
						{
							key: 'copyLink',
							label: 'others.copy_link',
							icon: 'ri-link',
						},
				  ]
				: []),
			...(!this.event.deleted && this.canUpdate
				? [
						{
							key: 'updateEvent',
							label: 'others.update',
							icon: 'ri-pencil-fill',
						},
				  ]
				: []),
			...(!this.event.deleted && this.canViewDetails
				? [
						{
							key: 'openDetails',
							label: 'others.view_details',
							icon: 'ri-eye-fill',
						},
				  ]
				: []),
			...(this.canDelete
				? [
						{
							key: 'deleteEvent',
							label: this.event.deleted ? 'others.restore' : 'others.delete',
							icon: this.event.deleted ? 'ri-history-fill' : 'ri-delete-bin-fill',
						},
				  ]
				: []),
		];
	}
}
