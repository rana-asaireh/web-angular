import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateDeleteRestoreComponent } from './update-delete-restore.component';

describe('UpdateDeleteRestoreComponent', () => {
	let component: UpdateDeleteRestoreComponent;
	let fixture: ComponentFixture<UpdateDeleteRestoreComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [UpdateDeleteRestoreComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(UpdateDeleteRestoreComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
