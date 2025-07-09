#!/bin/bash

# Function to create subcategories for a country
create_country_subcategories() {
    local country_id=$1
    local country_name_ar=$2
    local country_name_en=$3
    
    echo "Creating subcategories for $country_name_ar ($country_name_en)..."
    
    # Arabic News Sources (8 sources)
    curl -s -X POST http://localhost:5000/api/admin/subcategories \
      -H "Content-Type: application/json" \
      -d "{
        \"nameAr\": \"${country_name_ar} اليوم\",
        \"nameEn\": \"${country_name_en} Today\",
        \"description\": \"أخبار ${country_name_ar} اليومية\",
        \"countryId\": $country_id,
        \"isActive\": true,
        \"sortOrder\": 1
      }" > /dev/null

    curl -s -X POST http://localhost:5000/api/admin/subcategories \
      -H "Content-Type: application/json" \
      -d "{
        \"nameAr\": \"صحيفة ${country_name_ar}\",
        \"nameEn\": \"${country_name_en} Newspaper\",
        \"description\": \"الصحيفة الرئيسية في ${country_name_ar}\",
        \"countryId\": $country_id,
        \"isActive\": true,
        \"sortOrder\": 2
      }" > /dev/null

    curl -s -X POST http://localhost:5000/api/admin/subcategories \
      -H "Content-Type: application/json" \
      -d "{
        \"nameAr\": \"أخبار ${country_name_ar} الآن\",
        \"nameEn\": \"${country_name_en} News Now\",
        \"description\": \"آخر أخبار ${country_name_ar}\",
        \"countryId\": $country_id,
        \"isActive\": true,
        \"sortOrder\": 3
      }" > /dev/null

    curl -s -X POST http://localhost:5000/api/admin/subcategories \
      -H "Content-Type: application/json" \
      -d "{
        \"nameAr\": \"${country_name_ar} الجديدة\",
        \"nameEn\": \"New ${country_name_en}\",
        \"description\": \"أحدث أخبار ${country_name_ar}\",
        \"countryId\": $country_id,
        \"isActive\": true,
        \"sortOrder\": 4
      }" > /dev/null

    curl -s -X POST http://localhost:5000/api/admin/subcategories \
      -H "Content-Type: application/json" \
      -d "{
        \"nameAr\": \"راديو ${country_name_ar}\",
        \"nameEn\": \"${country_name_en} Radio\",
        \"description\": \"أخبار راديو ${country_name_ar}\",
        \"countryId\": $country_id,
        \"isActive\": true,
        \"sortOrder\": 5
      }" > /dev/null

    curl -s -X POST http://localhost:5000/api/admin/subcategories \
      -H "Content-Type: application/json" \
      -d "{
        \"nameAr\": \"تلفزيون ${country_name_ar}\",
        \"nameEn\": \"${country_name_en} TV\",
        \"description\": \"أخبار تلفزيون ${country_name_ar}\",
        \"countryId\": $country_id,
        \"isActive\": true,
        \"sortOrder\": 6
      }" > /dev/null

    curl -s -X POST http://localhost:5000/api/admin/subcategories \
      -H "Content-Type: application/json" \
      -d "{
        \"nameAr\": \"${country_name_ar} الرسمية\",
        \"nameEn\": \"Official ${country_name_en}\",
        \"description\": \"الأخبار الرسمية في ${country_name_ar}\",
        \"countryId\": $country_id,
        \"isActive\": true,
        \"sortOrder\": 7
      }" > /dev/null

    curl -s -X POST http://localhost:5000/api/admin/subcategories \
      -H "Content-Type: application/json" \
      -d "{
        \"nameAr\": \"${country_name_ar} 24\",
        \"nameEn\": \"${country_name_en} 24\",
        \"description\": \"أخبار ${country_name_ar} على مدار الساعة\",
        \"countryId\": $country_id,
        \"isActive\": true,
        \"sortOrder\": 8
      }" > /dev/null

    # English News Sources (4 sources)
    curl -s -X POST http://localhost:5000/api/admin/subcategories \
      -H "Content-Type: application/json" \
      -d "{
        \"nameAr\": \"${country_name_en} تايمز\",
        \"nameEn\": \"${country_name_en} Times\",
        \"description\": \"أخبار ${country_name_ar} باللغة الإنجليزية\",
        \"countryId\": $country_id,
        \"isActive\": true,
        \"sortOrder\": 9
      }" > /dev/null

    curl -s -X POST http://localhost:5000/api/admin/subcategories \
      -H "Content-Type: application/json" \
      -d "{
        \"nameAr\": \"${country_name_en} بوست\",
        \"nameEn\": \"${country_name_en} Post\",
        \"description\": \"صحيفة ${country_name_ar} الإنجليزية\",
        \"countryId\": $country_id,
        \"isActive\": true,
        \"sortOrder\": 10
      }" > /dev/null

    curl -s -X POST http://localhost:5000/api/admin/subcategories \
      -H "Content-Type: application/json" \
      -d "{
        \"nameAr\": \"${country_name_en} هيرالد\",
        \"nameEn\": \"${country_name_en} Herald\",
        \"description\": \"أخبار ${country_name_ar} الدولية\",
        \"countryId\": $country_id,
        \"isActive\": true,
        \"sortOrder\": 11
      }" > /dev/null

    curl -s -X POST http://localhost:5000/api/admin/subcategories \
      -H "Content-Type: application/json" \
      -d "{
        \"nameAr\": \"${country_name_en} ديلي\",
        \"nameEn\": \"${country_name_en} Daily\",
        \"description\": \"الأخبار اليومية من ${country_name_ar}\",
        \"countryId\": $country_id,
        \"isActive\": true,
        \"sortOrder\": 12
      }" > /dev/null
    
    echo "✓ Completed $country_name_ar"
}

# Create subcategories for all countries except Egypt (id=1)
create_country_subcategories 16 "الجزائر" "Algeria"
create_country_subcategories 22 "البحرين" "Bahrain"
create_country_subcategories 28 "جزر القمر" "Comoros"
create_country_subcategories 26 "جيبوتي" "Djibouti"
create_country_subcategories 12 "العراق" "Iraq"
create_country_subcategories 4 "الأردن" "Jordan"
create_country_subcategories 5 "الكويت" "Kuwait"
create_country_subcategories 11 "لبنان" "Lebanon"
create_country_subcategories 18 "ليبيا" "Libya"
create_country_subcategories 27 "موريتانيا" "Mauritania"
create_country_subcategories 15 "المغرب" "Morocco"
create_country_subcategories 23 "عمان" "Oman"
create_country_subcategories 14 "فلسطين" "Palestine"
create_country_subcategories 6 "قطر" "Qatar"
create_country_subcategories 3 "السعودية" "Saudi Arabia"
create_country_subcategories 25 "الصومال" "Somalia"
create_country_subcategories 19 "السودان" "Sudan"
create_country_subcategories 13 "سوريا" "Syria"
create_country_subcategories 17 "تونس" "Tunisia"
create_country_subcategories 2 "الإمارات" "UAE"
create_country_subcategories 24 "اليمن" "Yemen"

echo "🎉 All country subcategories created successfully!"
