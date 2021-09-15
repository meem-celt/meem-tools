from django.db.models import Q, Value
from django.db.models.functions import Lower, Concat, Replace

DatatableColumnObjects = DatatableColumnConfiguration.objects.annotate(name_lower=Lower('displayName')).filter(Q(name_lower__startswith='id') | Q(name_lower__endswith='name'))
DatatableColumnObjects.update(isSearchable=True)
for column in DatatableColumnObjects:
	column.save()

FormFieldAttributeObjects = FormFieldAttributeConfiguration.objects.filter(controlType__name__in=['typeheadDropdown','multiSelectCheckboxDropdown','multiSelectDropDown','multiSelectCheckboxDropdownSmall','multiSelectCheckboxDropdownTogglable']).exclude(url__isnull=True).exclude(url__exact='').filter(url__startswith='core')
FormFieldAttributeObjects1 = FormFieldAttributeObjects.filter(url__startswith='core/contact/')
FormFieldAttributeObjects2 = FormFieldAttributeObjects.filter(url__startswith='core/customerType')
FormFieldAttributeObjects3 = FormFieldAttributeObjects.filter(url__startswith='core/dsrmeeting/')
FormFieldAttributeObjects4 = FormFieldAttributeObjects.filter(url__startswith='core/salesPerson/')
FormFieldAttributeObjects5 = FormFieldAttributeObjects.filter(url__startswith='core/trafficker/')
FormFieldAttributeObjects.exclude(url__startswith='core/contact/').exclude(url__startswith='core/customerType/').exclude(url__startswith='core/dsrmeeting/').exclude(url__startswith='core/salesPerson/').exclude(url__startswith='core/trafficker/').update(url=Concat('url', Value('&search_fields=$id,$name&')))
FormFieldAttributeObjects1.update(url=Concat('url', Value('&search_fields=$id,$first_name,$last_name&')))
FormFieldAttributeObjects2.update(url=Concat('url', Value('&search_fields=$id,$content_type__model&')))
FormFieldAttributeObjects3.update(url=Concat('url', Value('&search_fields=$id,$meetingDateTime,$meetingType__name,$salesPerson__user__name&depth=2&')))
FormFieldAttributeObjects4.update(url=Concat('url', Value('&search_fields=$id,$user__name&depth=1&')))
FormFieldAttributeObjects5.update(url=Concat('url', Value('&search_fields=$id,$name&')))
FormFieldAttributeObjects.update(url=Replace('url', Value('&&'), Value('&')))
FormFieldAttributeObjects.update(url=Replace('url', Value('&ordering=name&ordering=name'), Value('&ordering=name')))
for field in FormFieldAttributeObjects:
	field.save()

SearchFilterFieldObjects = SearchFilterFields.objects.all()
SearchFilterFieldObjects.update(basic_search_fields_dataKeys='id,name')
for field in SearchFilterFieldObjects:
	field.save()