import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchSchemaBuilderComponent } from './search-schema-builder.component';

describe('SearchSchemaBuilderComponent', () => {
	let component: SearchSchemaBuilderComponent;
	let fixture: ComponentFixture<SearchSchemaBuilderComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SearchSchemaBuilderComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SearchSchemaBuilderComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
