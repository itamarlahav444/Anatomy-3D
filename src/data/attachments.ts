import { MUSCLES } from '.'
import type { Muscle } from './types'

/** Which bone an origin or insertion text names. Whole words, so "ulnaris" isn't the ulna and "iliotibial" isn't the tibia. */
const BONE_IN_TEXT: Record<string, RegExp> = {
  hip_bone: /iliac|ilium|ischi|pubi|acetabul|asis|psis|inguinal|obturator membrane/i,
  sacrum: /sacrum|coccyx/i,
  lumbar: /\blumbar|\bL\d|iliolumbar|^(?!sacrotuberous).*thoracolumbar/i,
  thoracic: /\bthoracic|\bT\d/i,
  cervical: /\bcervical|\bC\d|nuchae|nuchal ligament|\batlas|\baxis/i,
  ribs: /\bribs?\b|costal/i,
  sternum: /stern|xiphoid|manubri/i,
  skull:
    /mastoid|nuchal line|occipital|temporal (bone|fossa)|mandib|maxill|zygomatic|nasal bone|lacrimal|pterygoid plate|sphenoid|superciliary|orbital margin/i,
  hyoid: /hyoid/i,
  clavicle: /clavic/i,
  scapula: /scapula|acromion|coracoid|glenoid|supraspinous|infraspinous/i,
  humerus: /humer|intertubercular|epicondyle|supracondylar ridge/i,
  radius: /\bradius|\bradial (tuberosity|styloid|head)/i,
  ulna: /\bulnar?\b|olecranon/i,
  hand: /metacarpal|pisiform|hamate|capitate|trapezium|scaphoid|thumb|finger/i,
  femur: /femur|femoral|trochanter|linea aspera|gluteal tuberosity|spiral line|popliteal surface/i,
  patella: /patella/i,
  tibia: /\btibial?\b/i,
  fibula: /fibula/i,
  foot: /calcane|cuneiform|metatarsal|navicular|cuboid|hallux|\btoes/i,
}

/** Muscles with an origin or insertion on the bone. */
export function attachedMuscles(boneId: string): Muscle[] {
  const re = BONE_IN_TEXT[boneId]
  return re ? MUSCLES.filter((m) => [...m.origin, ...m.insertion].some((x) => re.test(x.la))) : []
}
