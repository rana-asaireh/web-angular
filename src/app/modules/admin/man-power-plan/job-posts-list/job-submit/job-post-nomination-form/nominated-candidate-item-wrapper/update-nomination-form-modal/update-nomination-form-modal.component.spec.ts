import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateNominationFormModalComponent } from './update-nomination-form-modal.component';

describe('UpdateNominationFormModalComponent', () => {
	let component: UpdateNominationFormModalComponent;
	let fixture: ComponentFixture<UpdateNominationFormModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [UpdateNominationFormModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(UpdateNominationFormModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
