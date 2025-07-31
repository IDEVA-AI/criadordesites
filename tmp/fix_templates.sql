-- Corrigir template V2.0 Coding
UPDATE template_structures 
SET structure = REPLACE(
    structure, 
    E'TOM_VOZ: """"{BRAND_VOICE}""""\nPERSONALIDADE: """"{CENTRAL_PHILOSOPHY}""""\nLINGUAGEM: """"{BRAND_VOICE}""""', 
    E'TOM_VOZ: """"{BRAND_VOICE}""""\nPERSONALIDADE: """"{CENTRAL_PHILOSOPHY}""""\nLINGUAGEM: """"{CENTRAL_PHILOSOPHY}""""'
)
WHERE template_type = 'v2-coding';

-- Corrigir template V2.0 Beta
UPDATE template_structures 
SET structure = REPLACE(
    structure, 
    E'TOM_VOZ: ""{BRAND_VOICE}""\nPERSONALIDADE: ""{CENTRAL_PHILOSOPHY}""\nLINGUAGEM: ""{BRAND_VOICE}""', 
    E'TOM_VOZ: ""{BRAND_VOICE}""\nPERSONALIDADE: ""{CENTRAL_PHILOSOPHY}""\nLINGUAGEM: ""{CENTRAL_PHILOSOPHY}""'
)
WHERE template_type = 'v2-beta';