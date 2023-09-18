import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FolderShapedButtonComponent } from './folder-shaped-button.component';

describe('FolderShapedButtonComponent', () => {
	let component: FolderShapedButtonComponent;
	let fixture: ComponentFixture<FolderShapedButtonComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FolderShapedButtonComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FolderShapedButtonComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
