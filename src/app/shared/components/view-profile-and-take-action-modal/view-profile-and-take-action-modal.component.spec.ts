import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewProfileAndTakeActionModalComponent } from './view-profile-and-take-action-modal.component';

describe('ViewProfileAndTakeActionModalComponent', () => {
	let component: ViewProfileAndTakeActionModalComponent;
	let fixture: ComponentFixture<ViewProfileAndTakeActionModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ViewProfileAndTakeActionModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ViewProfileAndTakeActionModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
