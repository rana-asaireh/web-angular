import {
	ChangeDetectorRef,
	Component,
	ContentChild,
	EventEmitter,
	Input,
	OnChanges,
	Output,
	SimpleChanges,
	TemplateRef,
} from '@angular/core';
import { OffcanvasWrapper } from '@shared/models/offcanvas.modal';
import { canvasSize } from '@shared/models/ui.model';

@Component({
	selector: 'hyr-offcanvas-wrapper',
	templateUrl: './offcanvas-wrapper.component.html',
	styleUrls: ['./offcanvas-wrapper.component.scss'],
})
export class OffcanvasWrapperComponent implements OnChanges {
	@Input() offcanvasSchema!: OffcanvasWrapper;
	@Input() isCanvasOpen!: boolean;
	@Input() size: canvasSize = 'canvas-sm';
	@Input() isFooterShown = false;
	@Input() canShowMarkAllAsRead = false;
	@Input() hideOfCanvasHeader = false;
	@Input() withPadding = true;
	@Output() offcanvasClicked = new EventEmitter<any>();
	@Output() offcanvasScrolled = new EventEmitter<any>();
	@Output() markAllAsReadClicked = new EventEmitter<any>();
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;
	@ContentChild('footerTemplate') footerTemplateRef!: TemplateRef<any>;

	constructor(private rf: ChangeDetectorRef) {}

	ngOnChanges(change: SimpleChanges): void {
		if (change.isCanvasOpen) {
			this.rf.detectChanges();
		}
	}

	clicked(): void {
		this.offcanvasClicked.emit();
	}

	onCanvasScroll($event: { target: EventTarget | null }): void {
		if ($event?.target) {
			const offcanvasDiv = $event.target as HTMLDivElement;
			if (Math.ceil(offcanvasDiv.offsetHeight + offcanvasDiv.scrollTop) >= offcanvasDiv.scrollHeight) {
				this.offcanvasScrolled.emit();
			}
		}
	}
	clickedOutside(): void {
		this.offcanvasClicked.emit();
	}
}
