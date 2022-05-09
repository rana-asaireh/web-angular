import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MoveToUnsuccessfulFormComponent } from './move-to-unsuccessful-form.component';

describe('MoveToUnsuccessfulFormComponent', () => {
	let component: MoveToUnsuccessfulFormComponent;
	let fixture: ComponentFixture<MoveToUnsuccessfulFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MoveToUnsuccessfulFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MoveToUnsuccessfulFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
