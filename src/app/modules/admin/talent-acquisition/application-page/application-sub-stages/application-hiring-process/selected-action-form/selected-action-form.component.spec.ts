import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectedActionFormComponent } from './selected-action-form.component';

describe('SelectedActionFormComponent', () => {
	let component: SelectedActionFormComponent;
	let fixture: ComponentFixture<SelectedActionFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SelectedActionFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SelectedActionFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
