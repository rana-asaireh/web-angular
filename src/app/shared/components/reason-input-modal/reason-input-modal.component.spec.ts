import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReasonInputModalComponent } from './reason-input-modal.component';

describe('ReasonInputModalComponent', () => {
	let component: ReasonInputModalComponent;
	let fixture: ComponentFixture<ReasonInputModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ReasonInputModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ReasonInputModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
