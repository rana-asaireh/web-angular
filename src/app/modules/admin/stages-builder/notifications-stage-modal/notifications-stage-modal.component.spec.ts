import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificationsStageModalComponent } from './notifications-stage-modal.component';

describe('NotificationsStageModalComponent', () => {
	let component: NotificationsStageModalComponent;
	let fixture: ComponentFixture<NotificationsStageModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [NotificationsStageModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(NotificationsStageModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
