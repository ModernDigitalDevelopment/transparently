
from flask import Blueprint, request, jsonify
from src.models.organization import Organization, db

organization_bp = Blueprint('organization', __name__)

@organization_bp.route('/organizations', methods=['GET'])
def get_organizations():
    """Get all organizations"""
    organizations = Organization.query.all()
    return jsonify([org.to_dict() for org in organizations])

@organization_bp.route('/organizations', methods=['POST'])
def create_organization():
    """Create a new organization"""
    data = request.get_json()
    
    if not data or not data.get('name') or not data.get('wallet_address'):
        return jsonify({'error': 'Name and wallet_address are required'}), 400
    
    # Check if wallet address already exists
    existing_org = Organization.query.filter_by(wallet_address=data['wallet_address']).first()
    if existing_org:
        return jsonify({'error': 'Organization with this wallet address already exists'}), 400
    
    organization = Organization(
        name=data['name'],
        description=data.get('description', ''),
        wallet_address=data['wallet_address']
    )
    
    db.session.add(organization)
    db.session.commit()
    
    return jsonify(organization.to_dict()), 201

@organization_bp.route('/organizations/<int:org_id>', methods=['GET'])
def get_organization(org_id):
    """Get a specific organization"""
    organization = Organization.query.get_or_404(org_id)
    return jsonify(organization.to_dict())

@organization_bp.route('/organizations/<int:org_id>', methods=['PUT'])
def update_organization(org_id):
    """Update an organization"""
    organization = Organization.query.get_or_404(org_id)
    data = request.get_json()
    
    if 'name' in data:
        organization.name = data['name']
    if 'description' in data:
        organization.description = data['description']
    if 'transparency_score' in data:
        organization.transparency_score = data['transparency_score']
        # Update tier based on score
        score = data['transparency_score']
        if score >= 90:
            organization.tier = 'platinum'
        elif score >= 70:
            organization.tier = 'gold'
        elif score >= 50:
            organization.tier = 'silver'
        elif score >= 30:
            organization.tier = 'bronze'
        else:
            organization.tier = 'unranked'
    
    db.session.commit()
    return jsonify(organization.to_dict())

@organization_bp.route('/organizations/<int:org_id>', methods=['DELETE'])
def delete_organization(org_id):
    """Delete an organization"""
    organization = Organization.query.get_or_404(org_id)
    db.session.delete(organization)
    db.session.commit()
    return '', 204

